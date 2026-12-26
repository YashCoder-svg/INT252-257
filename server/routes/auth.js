const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Student = require("../models/Student");
const Auth = require("../models/Auth");

const router = express.Router();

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

    const jwtSecret = process.env.JWT_SECRET || "lpu_hostel_jwt_secret_2026";

    const token = jwt.sign(
      { rollNumber: user.rollNumber, gender: student.gender, name: student.name },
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

module.exports = router;
