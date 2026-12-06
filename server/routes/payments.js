const express = require("express");
const router = express.Router();

const Payment = require("../models/Payment");
const Application = require("../models/Application");
const Student = require("../models/Student");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const studentOrAdminMiddleware = require("../middleware/studentOrAdminMiddleware");

const ALLOWED_METHODS = ["UPI", "Card", "NetBanking", "Challan"];
const ALLOWED_STATUSES = ["PENDING", "PAID", "VERIFIED", "FAILED", "REFUND_REQUESTED", "REFUNDED"];
const FeeConfig = require("../models/FeeConfig");

async function computeFeeBreakdownAsync(application) {
  const pref = application?.preferences?.[0] || {};
  const acType = pref.acPreference === "Non-AC" ? "Non-AC" : "AC";
  const roomType = pref.roomType || "Double";
  const cfg = await FeeConfig.findOne({ key: `${roomType}-${acType}` }).lean().catch(() => null);
  if (cfg) {
    const hostelFee = Number(cfg.hostelFee) || 95000;
    const messFee = Number(cfg.messFee) || 42000;
    const securityDeposit = Number(cfg.securityDeposit) || 5000;
    return { hostelFee, messFee, securityDeposit, totalAmount: hostelFee + messFee + securityDeposit };
  }
  return computeFeeBreakdown(application);
}

function computeFeeBreakdown(application) {
  const pref = application?.preferences?.[0] || {};
  const isNonAc = pref.acPreference === "Non-AC";
  const roomType = pref.roomType || "Double";
  const feeMap = {
    Single: isNonAc ? 105000 : 135000,
    Double: isNonAc ? 75000 : 95000,
    Triple: isNonAc ? 64000 : 82000,
    Quad: isNonAc ? 56000 : 72000,
  };
  const hostelFee = feeMap[roomType] || (isNonAc ? 75000 : 95000);
  const messFee = 42000;
  const securityDeposit = 5000;
  return {
    hostelFee,
    messFee,
    securityDeposit,
    totalAmount: hostelFee + messFee + securityDeposit,
  };
}

// GET /api/payments/my — Student's own payments and fee schedule
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const rollNumber = String(req.user.rollNumber || "").trim().toUpperCase();
    const [payments, applications] = await Promise.all([
      Payment.find({ studentRollNumber: rollNumber }).sort({ createdAt: -1 }).lean(),
      Application.find({ studentRollNumber: rollNumber }).sort({ submittedAt: -1 }).lean(),
    ]);

    const paidAppIds = new Set(
      payments
        .filter((p) => p.status === "PAID" || p.status === "VERIFIED")
        .map((p) => p.applicationId)
        .filter(Boolean)
    );

    const pendingDues = await Promise.all(
      applications
        .filter((a) => a.status !== "REJECTED" && a.status !== "CANCELLED" && a.status !== "WITHDRAWN" && !paidAppIds.has(a.applicationId))
        .map(async (a) => ({
          applicationId: a.applicationId,
          status: a.status,
          hostelName: a.assignedHostelName || a.preferences?.[0]?.hostelName || "Pending Allocation",
          roomNumber: a.assignedRoomNumber || "",
          ...(await computeFeeBreakdownAsync(a)),
        }))
    );

    return res.json({
      success: true,
      data: {
        payments,
        pendingDues,
      },
    });
  } catch (err) {
    console.error("[API:Payments] Student fetch failed:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to load payment records.",
    });
  }
});

// POST /api/payments/pay — Student submits a hostel fee payment
router.post("/pay", authMiddleware, async (req, res) => {
  try {
    const rollNumber = String(req.user.rollNumber || "").trim().toUpperCase();
    const { applicationId, paymentMethod, transactionRef, remarks } = req.body || {};

    const method = ALLOWED_METHODS.includes(paymentMethod) ? paymentMethod : "UPI";
    const appId = typeof applicationId === "string" ? applicationId.trim() : "";

    let application = null;
    if (appId) {
      application = await Application.findOne({
        applicationId: appId,
        studentRollNumber: rollNumber,
      }).lean();
      if (!application) {
        return res.status(404).json({
          success: false,
          message: "Application not found for this student.",
        });
      }
      const existing = await Payment.findOne({
        applicationId: appId,
        studentRollNumber: rollNumber,
        status: { $in: ["PAID", "VERIFIED"] },
      }).lean();
      if (existing) {
        return res.status(409).json({
          success: false,
          message: "Fee is already paid for this application.",
        });
      }
    }

    const student = await Student.findOne({ rollNumber }).lean();
    const fees = await computeFeeBreakdownAsync(application);
    const suffix = Math.floor(100000 + Math.random() * 900000);
    const paymentId = `PAY-2026-${suffix}`;
    const txnRef =
      typeof transactionRef === "string" && transactionRef.trim()
        ? transactionRef.trim()
        : `TXN-${method.toUpperCase()}-${suffix}`;

    const payment = await Payment.create({
      paymentId,
      applicationId: appId,
      studentRollNumber: rollNumber,
      studentName: application?.studentName || student?.name || "LPU Student",
      hostelName:
        application?.assignedHostelName ||
        application?.preferences?.[0]?.hostelName ||
        "LPU Residential Block",
      roomNumber: application?.assignedRoomNumber || "",
      ...fees,
      paymentMethod: method,
      transactionRef: txnRef,
      status: "PAID",
      remarks: typeof remarks === "string" ? remarks.trim() : "",
      paidAt: new Date(),
    });

    await Notification.create({
      recipientRole: "admin",
      type: "PAYMENT_SUBMITTED",
      title: "New Fee Payment Submitted",
      message: `${payment.studentName} (${rollNumber}) submitted ₹${payment.totalAmount.toLocaleString("en-IN")} via ${method} (${payment.paymentId}).`,
      metadata: { paymentId: payment.paymentId, studentRollNumber: rollNumber },
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: "Hostel fee payment recorded successfully.",
      data: payment,
    });
  } catch (err) {
    console.error("[API:Payments] Payment creation failed:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to process hostel fee payment.",
    });
  }
});

// GET /api/payments — Admin lists all student payments & summary stats
router.get("/", adminMiddleware, async (req, res) => {
  try {
    const query = {};
    if (req.query.status && ALLOWED_STATUSES.includes(req.query.status)) {
      query.status = req.query.status;
    }

    let payments = await Payment.find(query).sort({ createdAt: -1 }).lean();
    if (req.admin.scopeGender) {
      const students = await require("../models/Student").find({ gender: req.admin.scopeGender }).select("rollNumber").lean();
      const rolls = new Set(students.map((s) => String(s.rollNumber).toUpperCase()));
      payments = payments.filter((p) => rolls.has(String(p.studentRollNumber || "").toUpperCase()));
    }
    const summary = payments.reduce(
      (acc, p) => {
        if (p.status === "PAID" || p.status === "VERIFIED") {
          acc.totalCollected += p.totalAmount || 0;
        }
        if (p.status === "VERIFIED") acc.verifiedCount += 1;
        else if (p.status === "PAID") acc.awaitingVerificationCount += 1;
        else if (p.status === "PENDING") acc.pendingCount += 1;
        return acc;
      },
      {
        totalCollected: 0,
        verifiedCount: 0,
        awaitingVerificationCount: 0,
        pendingCount: 0,
        totalCount: payments.length,
      }
    );

    return res.json({
      success: true,
      data: payments,
      summary,
    });
  } catch (err) {
    console.error("[API:Payments] Admin fetch failed:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to load payments.",
    });
  }
});

// PATCH /api/payments/:paymentId/status — Admin verifies or updates payment status
router.patch("/:paymentId/status", adminMiddleware, async (req, res) => {
  try {
    const { status, remarks } = req.body || {};
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    const update = {
      status,
      ...(typeof remarks === "string" ? { remarks: remarks.trim() } : {}),
    };
    if (status === "VERIFIED") {
      update.verifiedAt = new Date();
      update.verifiedBy = req.admin?.email || "admin";
    } else if (status === "PAID") {
      update.paidAt = new Date();
    }

    if (req.admin.scopeGender) {
      const student = await require("../models/Student").findOne({ rollNumber: (await Payment.findOne({ paymentId: req.params.paymentId }).select("studentRollNumber").lean())?.studentRollNumber }).select("gender").lean();
      if (!student || student.gender !== req.admin.scopeGender) return res.status(403).json({ success: false, message: "This warden can only manage payments in their hostel wing." });
    }
    const updated = await Payment.findOneAndUpdate(
      { paymentId: req.params.paymentId },
      { $set: update },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found.",
      });
    }

    await Notification.create({
      recipientRole: "student",
      recipientRoll: updated.studentRollNumber,
      type: status === "VERIFIED" ? "PAYMENT_VERIFIED" : status === "FAILED" ? "PAYMENT_REJECTED" : "INFO",
      title: status === "VERIFIED" ? "Fee Payment Verified" : `Payment Status: ${status}`,
      message:
        status === "VERIFIED"
          ? `Your payment ${updated.paymentId} (₹${(updated.totalAmount || 0).toLocaleString("en-IN")}) has been verified by Accounts/Warden.`
          : `Your payment ${updated.paymentId} status was updated to ${status}.`,
      metadata: { paymentId: updated.paymentId, status },
    }).catch(() => {});

    return res.json({
      success: true,
      message: `Payment ${updated.paymentId} marked as ${status}.`,
      data: updated,
    });
  } catch (err) {
    console.error("[API:Payments] Status update failed:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update payment status.",
    });
  }
});

// GET /api/payments/fee-config — List configured hostel fee structures
router.get("/fee-config", async (req, res) => {
  try {
    let configs = await FeeConfig.find().sort({ roomType: 1, acType: 1 }).lean();
    if (configs.length === 0) {
      const defaults = [
        { key: "Single-AC", roomType: "Single", acType: "AC", hostelFee: 135000, messFee: 42000, securityDeposit: 5000 },
        { key: "Single-Non-AC", roomType: "Single", acType: "Non-AC", hostelFee: 105000, messFee: 42000, securityDeposit: 5000 },
        { key: "Double-AC", roomType: "Double", acType: "AC", hostelFee: 95000, messFee: 42000, securityDeposit: 5000 },
        { key: "Double-Non-AC", roomType: "Double", acType: "Non-AC", hostelFee: 75000, messFee: 42000, securityDeposit: 5000 },
        { key: "Triple-AC", roomType: "Triple", acType: "AC", hostelFee: 82000, messFee: 42000, securityDeposit: 5000 },
        { key: "Triple-Non-AC", roomType: "Triple", acType: "Non-AC", hostelFee: 64000, messFee: 42000, securityDeposit: 5000 },
        { key: "Quad-AC", roomType: "Quad", acType: "AC", hostelFee: 72000, messFee: 42000, securityDeposit: 5000 },
        { key: "Quad-Non-AC", roomType: "Quad", acType: "Non-AC", hostelFee: 56000, messFee: 42000, securityDeposit: 5000 },
      ];
      configs = await FeeConfig.insertMany(defaults);
    }
    res.json({ success: true, data: configs });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to load fee config." });
  }
});

// POST /api/payments/fee-config — Save/update a fee configuration
router.post("/fee-config", adminMiddleware, async (req, res) => {
  try {
    const { roomType, acType, hostelFee, messFee, securityDeposit, latePenaltyPerDay, dueDateDays } = req.body;
    const key = `${roomType}-${acType}`;
    const doc = await FeeConfig.findOneAndUpdate(
      { key },
      {
        $set: {
          roomType,
          acType,
          hostelFee: Number(hostelFee) || 75000,
          messFee: Number(messFee) || 42000,
          securityDeposit: Number(securityDeposit) || 5000,
          latePenaltyPerDay: Number(latePenaltyPerDay) || 250,
          dueDateDays: Number(dueDateDays) || 15,
          updatedBy: req.admin?.email || "Warden",
        },
      },
      { upsert: true, new: true }
    );
    res.json({ success: true, message: `Fee config ${key} updated.`, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to save fee config." });
  }
});

// POST /api/payments/invoice — Admin generates a student fee invoice
router.post("/invoice", adminMiddleware, async (req, res) => {
  try {
    const roll = String(req.body.studentRollNumber || "").trim().toUpperCase();
    const student = await Student.findOne({ rollNumber: roll }).lean();
    if (!student) return res.status(404).json({ success: false, message: "Student not found." });
    if (req.admin?.scopeGender && student.gender !== req.admin.scopeGender) {
      return res.status(403).json({ success: false, message: "Scoped to your wing only." });
    }
    const appDoc = await Application.findOne({ studentRollNumber: roll }).sort({ submittedAt: -1 }).lean();
    const fees = computeFeeBreakdown(appDoc);
    const suffix = Math.floor(100000 + Math.random() * 900000);
    const inv = await Payment.create({
      paymentId: `INV-2026-${suffix}`,
      invoiceNumber: `LPU-INV-${suffix}`,
      applicationId: appDoc?.applicationId || "",
      studentRollNumber: roll,
      studentName: student.name,
      hostelName: appDoc?.assignedHostelName || appDoc?.preferences?.[0]?.hostelName || "",
      roomNumber: appDoc?.assignedRoomNumber || "",
      hostelFee: Number(req.body.hostelFee) || fees.hostelFee,
      messFee: Number(req.body.messFee) || fees.messFee,
      securityDeposit: Number(req.body.securityDeposit) || fees.securityDeposit,
      totalAmount: (Number(req.body.hostelFee) || fees.hostelFee) + (Number(req.body.messFee) || fees.messFee) + (Number(req.body.securityDeposit) || fees.securityDeposit),
      dueDate: new Date(Date.now() + 15 * 86400 * 1000),
      status: "PENDING",
      remarks: req.body.remarks || "Hostel & Mess Semester Fee Invoice",
    });

    await Notification.create({
      recipientRole: "student",
      recipientRoll: roll,
      type: "FEE_INVOICE",
      title: `New Fee Invoice ${inv.invoiceNumber}`,
      message: `An invoice of ₹${inv.totalAmount.toLocaleString("en-IN")} has been generated. Due in 15 days.`,
    }).catch(() => {});

    res.status(201).json({ success: true, message: `Invoice ${inv.invoiceNumber} generated.`, data: inv });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to generate invoice." });
  }
});

// POST /api/payments/:paymentId/remind — Send payment reminder notification
router.post("/:paymentId/remind", adminMiddleware, async (req, res) => {
  try {
    const p = await Payment.findOneAndUpdate(
      { paymentId: req.params.paymentId },
      { $set: { reminderSentAt: new Date() } },
      { new: true }
    );
    if (!p) return res.status(404).json({ success: false, message: "Payment not found." });
    await Notification.create({
      recipientRole: "student",
      recipientRoll: p.studentRollNumber,
      type: "PAYMENT_REMINDER",
      title: "Hostel Fee Payment Reminder",
      message: `Reminder: Payment ${p.paymentId} (₹${(p.totalAmount || 0).toLocaleString("en-IN")}) is pending. Please clear dues promptly.`,
    }).catch(() => {});
    res.json({ success: true, message: `Payment reminder sent to ${p.studentRollNumber}.`, data: p });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to send reminder." });
  }
});

// POST /api/payments/:paymentId/refund — Student requests refund or admin approves refund
router.post("/:paymentId/refund", studentOrAdminMiddleware, async (req, res) => {
  try {
    const p = await Payment.findOne({ paymentId: req.params.paymentId });
    if (!p) return res.status(404).json({ success: false, message: "Payment not found." });
    if (req.user && !req.admin && String(p.studentRollNumber) !== String(req.user.rollNumber)) {
      return res.status(403).json({ success: false, message: "Unauthorized refund request." });
    }
    if (req.body.approve) {
      if (!req.admin) return res.status(403).json({ success: false, message: "Admin access required to approve refund." });
      p.status = "REFUNDED";
      p.remarks = req.body.remarks || "Refund approved and processed by Warden/Accounts";
    } else {
      p.status = "REFUND_REQUESTED";
      p.refundReason = req.body.reason || "Requested by student";
      p.refundRequestedAt = new Date();
    }
    await p.save();
    res.json({ success: true, message: `Payment updated to ${p.status}.`, data: p });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to process refund." });
  }
});

// PATCH /api/payments/:paymentId/penalty — Apply late payment penalty
router.patch("/:paymentId/penalty", adminMiddleware, async (req, res) => {
  try {
    const penalty = Math.max(0, Number(req.body.penalty) || 500);
    const p = await Payment.findOne({ paymentId: req.params.paymentId });
    if (!p) return res.status(404).json({ success: false, message: "Payment not found." });
    p.latePenalty = (p.latePenalty || 0) + penalty;
    p.totalAmount = (p.totalAmount || 0) + penalty;
    p.remarks = `${p.remarks ? p.remarks + " | " : ""}Late fee +₹${penalty}`;
    await p.save();
    res.json({ success: true, message: `Added ₹${penalty} late penalty.`, data: p });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to apply penalty." });
  }
});

module.exports = router;
