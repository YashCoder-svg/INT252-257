const express = require("express");
const router = express.Router();

const Payment = require("../models/Payment");
const Application = require("../models/Application");
const Student = require("../models/Student");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const ALLOWED_METHODS = ["UPI", "Card", "NetBanking", "Challan"];
const ALLOWED_STATUSES = ["PENDING", "PAID", "VERIFIED", "FAILED"];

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

    const pendingDues = applications
      .filter((a) => a.status !== "REJECTED" && !paidAppIds.has(a.applicationId))
      .map((a) => ({
        applicationId: a.applicationId,
        status: a.status,
        hostelName: a.assignedHostelName || a.preferences?.[0]?.hostelName || "Pending Allocation",
        roomNumber: a.assignedRoomNumber || "",
        ...computeFeeBreakdown(a),
      }));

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
    const fees = computeFeeBreakdown(application);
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

module.exports = router;
