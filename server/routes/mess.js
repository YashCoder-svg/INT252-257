const express = require("express");
const router = express.Router();
const MessSubscription = require("../models/MessSubscription");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const Student = require("../models/Student");
const Hostel = require("../models/Hostel");

const MEAL_OPTIONS = ["Breakfast", "Lunch", "Evening Tea", "Dinner"];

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
router.get("/plans", async (req, res) => {
  try {
    const gender = req.query.gender === "Female" ? "Female" : req.query.gender === "Male" ? "Male" : null;
    const hostels = gender ? await Hostel.find({ genderAllowed: gender }).select("code name genderAllowed").sort({ code: 1 }).lean() : [];
    res.json({ success: true, data: MESS_PLANS, hostels });
  } catch (_) {
    res.status(500).json({ success: false, message: "Failed to load mess plans." });
  }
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
    const student = await Student.findOne({ rollNumber: roll }).lean();
    const requestedCode = String(req.body.hostelCode || "").trim().toUpperCase().replace(/-/g, "");
    const eligibleHostels = await Hostel.find({ genderAllowed: student?.gender || req.user.gender }).select("code name genderAllowed").lean();
    const hostel = eligibleHostels.find((h) => String(h.code).toUpperCase().replace(/-/g, "") === requestedCode);
    if (!hostel) return res.status(400).json({ success: false, message: "Select a hostel mess in your eligible BH/GH wing." });
    const plan = MESS_PLANS.find((p) => p.id === planId);
    if (!plan) {
      return res.status(400).json({ success: false, message: "Invalid mess plan selected." });
    }

    const requestedMeals = Array.isArray(req.body.mealSelection) ? req.body.mealSelection : MEAL_OPTIONS;
    const mealSelection = MEAL_OPTIONS.filter((meal) => requestedMeals.includes(meal));
    if (!mealSelection.length) return res.status(400).json({ success: false, message: "Select at least one meal per day." });
    const annualFee = Math.round((plan.annualFee * mealSelection.length) / MEAL_OPTIONS.length);
    const messBlock = `${hostel.code} Dining Hall`;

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
      annualFee,
      messBlock,
      hostelCode: hostel.code,
      wing: hostel.genderAllowed === "Female" ? "GH" : "BH",
      mealsPerDay: mealSelection.length,
      mealSelection,
      status: "PENDING_VERIFICATION",
    });

    await Notification.create({
      recipientRole: "admin",
      type: "MESS_SUBSCRIBED",
      title: "New Mess Plan Selection",
      message: "New block-specific mess request submitted; meal count and amount are stored on the request.",
      metadata: { studentRollNumber: roll, planId: plan.id, hostelCode: hostel.code },
    }).catch(() => {});

    res.status(201).json({
      success: true,
      message: "New block-specific mess request submitted; meal count and amount are stored on the request.",
      data: created,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to save mess selection." });
  }
});

// GET /api/mess/admin — Admin view all mess subscriptions
router.get("/admin", adminMiddleware, async (req, res) => {
  try {
    const requestedCode = String(req.query.hostelCode || "").trim();
    const filter = requestedCode && requestedCode !== "ALL" ? { hostelCode: requestedCode } : {};
    const scopedHostels = await Hostel.find(
      req.admin.scopeGender ? { genderAllowed: req.admin.scopeGender } : {}
    )
      .select("code name genderAllowed")
      .sort({ code: 1 })
      .lean();
    if (req.admin.scopeGender) {
      const codes = scopedHostels.map((h) => h.code);
      if (requestedCode && requestedCode !== "ALL" && !codes.includes(requestedCode)) {
        return res.status(403).json({ success: false, message: "This warden can only view their hostel wing." });
      }
      if (!requestedCode || requestedCode === "ALL") {
        filter.hostelCode = { $in: codes };
      }
    }
    const subs = await MessSubscription.find(filter).sort({ createdAt: -1 }).lean();
    const summary = MESS_PLANS.map((p) => ({
      planId: p.id,
      planName: p.name,
      count: subs.filter((s) => s.planId === p.id && s.status !== "CANCELLED").length,
      activeCount: subs.filter((s) => s.planId === p.id && s.status === "ACTIVE").length,
    }));
    const byBlock = scopedHostels.map((h) => {
      const blockSubs = subs.filter((s) => s.hostelCode === h.code && s.status !== "CANCELLED");
      return {
        hostelCode: h.code,
        hostelName: h.name,
        wing: h.genderAllowed === "Female" ? "GH" : "BH",
        totalCount: blockSubs.length,
        pendingCount: blockSubs.filter((s) => s.status === "PENDING_VERIFICATION").length,
        activeCount: blockSubs.filter((s) => s.status === "ACTIVE").length,
      };
    });
    res.json({ success: true, data: subs, summary, byBlock });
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
    const existing = await MessSubscription.findById(req.params.id).lean();
    if (req.admin.scopeGender && existing?.wing !== (req.admin.scopeGender === "Female" ? "GH" : "BH")) return res.status(403).json({ success: false, message: "This warden can only manage their hostel wing." });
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
          ? `Your ${updated.hostelCode || "hostel"} mess plan (${updated.planName}, ${updated.mealsPerDay} meal(s)/day) is now ACTIVE.`
          : `Your mess plan (${updated.planName}) status is now ${status}.`,
    }).catch(() => {});

    res.json({ success: true, message: "Mess subscription updated.", data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update mess subscription." });
  }
});

module.exports = router;
