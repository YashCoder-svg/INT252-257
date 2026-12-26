const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Student = require("../models/Student");
const Auth = require("../models/Auth");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const SESSION_ACTIVE_WINDOW_MS = 2 * 60 * 1000;

router.post("/register", (req, res) => {
  return res.status(403).json({
    success: false,
    code: "PUBLIC_REGISTRATION_DISABLED",
    error: "403 Forbidden — Registration Disabled",
    message: "Self-registration is disabled. Only pre-enrolled LPU university UMS accounts can sign in.",
  });
});

router.post("/login", async (req, res) => {
  try {
    const { rollNumber, password, gender } = req.body;

    if (!rollNumber || !password) {
      return res.status(400).json({
        success: false,
        code: "MISSING_FIELDS",
        error: "400 Bad Request — Missing Credentials",
        message: "Registration Number (UMS ID) and password are required.",
      });
    }

    const cleanRoll = String(rollNumber).trim();

    if (!/^\d{8}$/.test(cleanRoll)) {
      return res.status(400).json({
        success: false,
        code: "INVALID_FORMAT",
        error: "400 Bad Request — Invalid UMS ID Format",
        message: `Invalid Registration Number '${cleanRoll}'. LPU UMS ID must be an 8-digit number (e.g., 12304567).`,
      });
    }

    const student = await Student.findOne({ rollNumber: cleanRoll });
    const user = await Auth.findOne({ rollNumber: cleanRoll });

    if (!student || !user) {
      return res.status(401).json({
        success: false,
        code: "UNREGISTERED_STUDENT",
        error: "401 Unauthorized — Unregistered Student",
        message: `Unauthorized Access: Registration Number '${cleanRoll}' is not registered in the LPU UMS Hostel Portal.`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        code: "INVALID_PASSWORD",
        error: "401 Unauthorized — Wrong Password",
        message: `Unauthorized Access: Incorrect password entered for Registration Number '${cleanRoll}'.`,
      });
    }

    if (gender && student.gender && gender !== student.gender) {
      return res.status(403).json({
        success: false,
        code: "GENDER_MISMATCH",
        error: "403 Unauthorized — Gender Policy Mismatch",
        message: `Unauthorized Selection: UMS ID '${cleanRoll}' (${student.name}) is registered as a ${student.gender} student. Please select '${student.gender}' to continue.`,
      });
    }

    const now = Date.now();
    const lastSeenMs = user.sessionLastSeen ? new Date(user.sessionLastSeen).getTime() : 0;
    if (user.activeSessionId && now - lastSeenMs < SESSION_ACTIVE_WINDOW_MS) {
      return res.status(409).json({
        success: false,
        code: "SESSION_ALREADY_ACTIVE",
        error: "409 Conflict — System Already Active",
        message: `System is already active: Registration Number '${cleanRoll}' is currently logged in from another browser or session. Please logout there first before signing in again.`,
      });
    }

    const sessionId = crypto.randomUUID();
    await Auth.updateOne(
      { _id: user._id },
      { $set: { activeSessionId: sessionId, sessionLastSeen: new Date() } }
    );
    if (authMiddleware.invalidateSessionCache) authMiddleware.invalidateSessionCache(user.rollNumber);

    const jwtSecret = process.env.JWT_SECRET || "lpu_hostel_jwt_secret_2026";

    const token = jwt.sign(
      { rollNumber: user.rollNumber, gender: student.gender, name: student.name, sid: sessionId },
      jwtSecret,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      student: {
        rollNumber: student.rollNumber,
        name: student.name,
        email: student.email,
        gender: student.gender,
        department: student.department,
        year: student.year,
        cgpa: student.cgpa,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      code: "SERVER_ERROR",
      error: "500 Internal Server Error",
      message: error.message,
    });
  }
});

router.post("/heartbeat", authMiddleware, async (req, res) => {
  try {
    if (!req.user?.sid) {
      return res.status(401).json({
        success: false,
        code: "SESSION_UPGRADE_REQUIRED",
        message: "Please sign in again to activate single-session protection.",
      });
    }

    const updated = await Auth.updateOne(
      { rollNumber: req.user.rollNumber, activeSessionId: req.user.sid },
      { $set: { sessionLastSeen: new Date() } }
    );

    if (!updated.matchedCount) {
      return res.status(401).json({
        success: false,
        code: "SESSION_TERMINATED",
        message: "Your session has ended. Please sign in again.",
      });
    }

    return res.json({ success: true, active: true });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Heartbeat failed." });
  }
});

router.post("/logout", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const jwtSecret = process.env.JWT_SECRET || "lpu_hostel_jwt_secret_2026";
      const decoded = jwt.verify(token, jwtSecret);
      if (decoded?.rollNumber && decoded?.sid) {
        await Auth.updateOne(
          { rollNumber: decoded.rollNumber, activeSessionId: decoded.sid },
          { $set: { activeSessionId: null, sessionLastSeen: null } }
        );
        if (authMiddleware.invalidateSessionCache) authMiddleware.invalidateSessionCache(decoded.rollNumber);
      }
    }
    return res.json({ success: true, message: "Logged out successfully." });
  } catch (_) {
    return res.json({ success: true, message: "Session cleared." });
  }
});

module.exports = router;
