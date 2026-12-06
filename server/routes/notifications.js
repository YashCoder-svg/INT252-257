const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// GET /api/notifications/my — Student notifications
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const roll = String(req.user.rollNumber || "").trim().toUpperCase();
    const list = await Notification.find({
      recipientRole: "student",
      recipientRoll: roll,
    })
      .sort({ createdAt: -1 })
      .limit(40)
      .lean();
    const unreadCount = list.filter((n) => !n.isRead).length;
    res.json({ success: true, unreadCount, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to load notifications." });
  }
});

// PATCH /api/notifications/my/read-all — Mark all student notifications read
router.patch("/my/read-all", authMiddleware, async (req, res) => {
  try {
    const roll = String(req.user.rollNumber || "").trim().toUpperCase();
    await Notification.updateMany(
      { recipientRole: "student", recipientRoll: roll, isRead: false },
      { $set: { isRead: true } }
    );
    res.json({ success: true, message: "All notifications marked as read." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update notifications." });
  }
});

// GET /api/notifications/admin — Admin notifications
router.get("/admin", adminMiddleware, async (req, res) => {
  try {
    let list = await Notification.find({ recipientRole: "admin" })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    if (req.admin.scopeGender) {
      const Student = require("../models/Student");
      const rolls = await Student.find({ gender: req.admin.scopeGender }).distinct("rollNumber");
      const allowed = new Set(rolls.map((roll) => String(roll).toUpperCase()));
      list = list.filter((n) => !n.metadata?.studentRollNumber || allowed.has(String(n.metadata.studentRollNumber).toUpperCase()));
    }
    const unreadCount = list.filter((n) => !n.isRead).length;
    res.json({ success: true, unreadCount, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to load admin notifications." });
  }
});

// PATCH /api/notifications/admin/read-all — Mark all admin notifications read
router.patch("/admin/read-all", adminMiddleware, async (req, res) => {
  try {
    await Notification.updateMany(
      { recipientRole: "admin", isRead: false },
      { $set: { isRead: true } }
    );
    res.json({ success: true, message: "Admin notifications marked as read." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update notifications." });
  }
});

module.exports = router;
