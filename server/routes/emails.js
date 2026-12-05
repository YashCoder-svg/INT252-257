const express = require("express");
const router = express.Router();
const EmailLog = require("../models/EmailLog");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  getSmtpConfig,
  updateSmtpConfig,
  verifySmtpConnection,
  sendApprovalEmail,
} = require("../services/mailer");

// GET /api/emails/my - Logged-in student's received LPU hostel approval emails
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const roll = String(req.user.rollNumber || "").trim().toUpperCase();
    const logs = await EmailLog.find({ recipientRoll: roll })
      .sort({ sentAt: -1 })
      .limit(25)
      .lean();
    res.json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch student email inbox." });
  }
});

// GET /api/emails/logs - Admin: list all dispatched approval emails across all students
router.get("/logs", adminMiddleware, async (req, res) => {
  try {
    const logs = await EmailLog.find({})
      .sort({ sentAt: -1 })
      .limit(100)
      .lean();
    res.json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch email logs." });
  }
});

// GET /api/emails/settings - Admin: check current SMTP configuration (never returns password)
router.get("/settings", adminMiddleware, async (req, res) => {
  const cfg = getSmtpConfig();
  res.json({
    success: true,
    data: {
      configured: cfg.configured,
      host: cfg.host || "smtp.gmail.com",
      port: cfg.port || 465,
      secure: cfg.secure,
      user: cfg.user || "",
      from: cfg.from,
      hasPassword: Boolean(cfg.pass),
      mode: cfg.configured ? "smtp" : "ethereal-fallback",
    },
  });
});

// POST /api/emails/settings - Admin: configure Gmail / custom SMTP and optionally send a test email
router.post("/settings", adminMiddleware, async (req, res) => {
  try {
    const { host, port, secure, user, pass, from, testRecipient } = req.body;
    if (!user || !String(user).includes("@")) {
      return res.status(400).json({ success: false, message: "A valid sender email address is required." });
    }
    const existing = getSmtpConfig();
    if (!pass && !existing.pass) {
      return res.status(400).json({
        success: false,
        message: "App Password / SMTP password is required (for Gmail, use your 16-character Google App Password).",
      });
    }

    updateSmtpConfig({
      host: host || "smtp.gmail.com",
      port: port || 465,
      secure: secure !== undefined ? secure : true,
      user,
      pass: pass || existing.pass,
      from,
    });

    const verification = await verifySmtpConnection();
    if (!verification.ok) {
      return res.status(400).json({
        success: false,
        message: `SMTP Authentication Failed: ${verification.message}`,
      });
    }

    let testResult = null;
    const target = (testRecipient || "").trim();
    if (target && target.includes("@")) {
      testResult = await sendApprovalEmail({
        studentName: "Test Student",
        studentRollNumber: "12304567",
        studentEmail: target,
        applicationId: "APP-2026-VERIFY",
        hostelCode: "BH-1",
        hostelName: "Boys Hostel 1",
        roomNumber: "204",
        floor: 2,
        roomType: "Double",
        acType: "AC",
        bedNumber: "B2",
        totalBeds: 2,
        occupiedSeats: 2,
        vacantSeats: 0,
        rentPerSemester: 54000,
        existingRoommates: [
          { name: "Arjun Sharma", rollNumber: "12345678", department: "Computer Science", bedNumber: "B1" },
        ],
        type: "TEST_EMAIL",
        bookingLabel: "Booking (SMTP Test)",
      });
    }

    res.json({
      success: true,
      message: verification.message,
      testResult,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || "Failed to update SMTP settings." });
  }
});

// POST /api/emails/test - Admin: send a test allotment email to any student email
router.post("/test", adminMiddleware, async (req, res) => {
  try {
    const recipient = (req.body.recipientEmail || req.body.to || "").trim();
    if (!recipient || !recipient.includes("@")) {
      return res.status(400).json({ success: false, message: "Valid recipient email address is required." });
    }
    const result = await sendApprovalEmail({
      studentName: req.body.studentName || "LPU Student",
      studentRollNumber: req.body.rollNumber || "12417932",
      studentEmail: recipient,
      applicationId: `TEST-${Date.now().toString().slice(-6)}`,
      hostelCode: "BH-1",
      hostelName: "Boys Hostel 1",
      roomNumber: "101",
      floor: 1,
      roomType: "Double",
      acType: "AC",
      bedNumber: "B2",
      totalBeds: 2,
      occupiedSeats: 2,
      vacantSeats: 0,
      rentPerSemester: 54000,
      existingRoommates: [
        { name: "Arjun Sharma", rollNumber: "12304567", department: "Computer Science", bedNumber: "B1" },
      ],
      type: "TEST_EMAIL",
      bookingLabel: "Booking (Test Mail)",
    });

    res.json({ success: true, message: `Email dispatched via ${result.mode} to ${recipient}`, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
