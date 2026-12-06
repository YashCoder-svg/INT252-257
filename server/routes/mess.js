const express = require("express");
const router = express.Router();
const MessSubscription = require("../models/MessSubscription");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const MESS_PLANS = [
  {
    id: "STD-VEG",
    name: "Standard Vegetarian Mess",
    dietType: "Veg",
    annualFee: 42000,
    messBlock: "Central Dining Hall · North & South",
    meals: "Breakfast, Lunch, Evening Tea & Dinner (4 meals/day)",
    highlights: ["Unlimited staples", "Weekly special menu", "Hygienic RO water"],
  },
  {
    id: "COMBO-NONVEG",
    name: "North-South Combo (Veg + Non-Veg)",
    dietType: "Non-Veg",
    annualFee: 48500,
    messBlock: "BH/GH Regional Dining Wing",
    meals: "4 meals/day + 4x weekly chicken/egg specials",
    highlights: ["South & North Indian counters", "Non-Veg 4 days/week", "Curd & salad bar"],
  },
  {
    id: "GYM-PROTEIN",
    name: "Athlete & High-Protein Diet Plan",
    dietType: "High-Protein Gym",
    annualFee: 54000,
    messBlock: "Uni-Fitness Dining Lounge",
    meals: "4 meals/day + boiled eggs / paneer / sprouts & whey add-on",
    highlights: ["120g+ daily protein options", "Low-oil preparation", "Nutritionist menu"],
  },
  {
    id: "JAIN-SPECIAL",
    name: "Jain & Satvik Special Mess",
    dietType: "Jain / Special",
    annualFee: 44000,
    messBlock: "Dedicated Satvik Kitchen",
    meals: "4 meals/day prepared separately without onion/garlic",
    highlights: ["Separate utensils & kitchen", "Fresh seasonal fruits", "Pure ghee rotis"],
  },
];

// GET /api/mess/plans — Public/authenticated mess plan catalog
router.get("/plans", (req, res) => {
  res.json({ success: true, data: MESS_PLANS });
});

// GET /api/mess/my — Student's current mess subscription
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const roll = String(req.user.rollNumber || "").trim().toUpperCase();
    const sub = await MessSubscription.findOne({
      studentRollNumber: roll,
      status: { $ne: "CANCELLED" },
    })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: sub || null });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to load mess subscription." });
  }
});

// POST /api/mess/subscribe — Student selects/updates mess plan
router.post("/subscribe", authMiddleware, async (req, res) => {
  try {
    const roll = String(req.user.rollNumber || "").trim().toUpperCase();
    const studentName = req.user.name || req.body.studentName || "LPU Student";
    const { planId } = req.body;
    const plan = MESS_PLANS.find((p) => p.id === planId);
    if (!plan) {
      return res.status(400).json({ success: false, message: "Invalid mess plan selected." });
    }

    await MessSubscription.updateMany(
      { studentRollNumber: roll, status: { $ne: "CANCELLED" } },
      { $set: { status: "CANCELLED", remarks: "Replaced by newer mess plan selection" } }
    );

    const created = await MessSubscription.create({
      studentRollNumber: roll,
      studentName,
      planId: plan.id,
      planName: plan.name,
      dietType: plan.dietType,
      annualFee: plan.annualFee,
      messBlock: plan.messBlock,
      status: "PENDING_VERIFICATION",
    });

    await Notification.create({
      recipientRole: "admin",
      type: "MESS_SUBSCRIBED",
      title: "New Mess Plan Selection",
      message: `${studentName} (${roll}) selected ${plan.name} (₹${plan.annualFee.toLocaleString("en-IN")}/yr).`,
      metadata: { studentRollNumber: roll, planId: plan.id },
    }).catch(() => {});

    res.status(201).json({
      success: true,
      message: `${plan.name} selected and sent for Warden verification.`,
      data: created,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to save mess selection." });
  }
});

// GET /api/mess/admin — Admin view all mess subscriptions
router.get("/admin", adminMiddleware, async (req, res) => {
  try {
    const subs = await MessSubscription.find({}).sort({ createdAt: -1 }).lean();
    const summary = MESS_PLANS.map((p) => ({
      planId: p.id,
      planName: p.name,
      count: subs.filter((s) => s.planId === p.id && s.status !== "CANCELLED").length,
      activeCount: subs.filter((s) => s.planId === p.id && s.status === "ACTIVE").length,
    }));
    res.json({ success: true, data: subs, summary });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to load mess subscriptions." });
  }
});

// PATCH /api/mess/admin/:id/status — Admin activates or cancels a mess subscription
router.patch("/admin/:id/status", adminMiddleware, async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!["ACTIVE", "CANCELLED", "PENDING_VERIFICATION"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status." });
    }
    const updated = await MessSubscription.findByIdAndUpdate(
      req.params.id,
      { $set: { status, remarks: remarks || "" } },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: "Mess subscription not found." });
    }

    await Notification.create({
      recipientRole: "student",
      recipientRoll: updated.studentRollNumber,
      type: "MESS_SUBSCRIBED",
      title: status === "ACTIVE" ? "Mess Plan Confirmed" : "Mess Plan Updated",
      message:
        status === "ACTIVE"
          ? `Your mess plan (${updated.planName}) is now ACTIVE.`
          : `Your mess plan (${updated.planName}) status is now ${status}.`,
    }).catch(() => {});

    res.json({ success: true, message: "Mess subscription updated.", data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update mess subscription." });
  }
});

module.exports = router;
