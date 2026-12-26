const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const Student = require("../models/Student");
const Auth = require("../models/Auth");
const Notification = require("../models/Notification");

router.get("/", adminMiddleware, async (req, res) => {
  try {
    const studentQuery = req.admin.scopeGender ? { gender: req.admin.scopeGender } : {};
    const students = await Student.find(studentQuery)
      .sort({ createdAt: -1 })
      .limit(50)
      .select("rollNumber name email department gender year cgpa category createdAt");
    res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/", adminMiddleware, async (req, res) => {
  try {
    const { rollNumber, name, password, email, department, gender, year, cgpa, category } = req.body;
    const cleanRoll = String(rollNumber || "").trim();
    const cleanName = String(name || "").trim();
    const cleanPassword = String(password || "");
    const targetGender = req.admin.scopeGender || gender || "Male";

    if (!/^\d{8}$/.test(cleanRoll)) {
      return res.status(400).json({
        success: false,
        message: "UMS Registration Number must be an exact 8-digit number (e.g., 12407676).",
      });
    }
    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Student full name is required (at least 2 characters).",
      });
    }
    if (!cleanPassword || cleanPassword.length < 5) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 5 characters long.",
      });
    }
    if (!["Male", "Female"].includes(targetGender)) {
      return res.status(400).json({
        success: false,
        message: "Gender must be Male or Female.",
      });
    }
    if (req.admin.scopeGender && gender && gender !== req.admin.scopeGender) {
      return res.status(403).json({
        success: false,
        message: `You can only enroll ${req.admin.scopeGender} students in your hostel wing.`,
      });
    }

    const [existingStudent, existingAuth] = await Promise.all([
      Student.findOne({ rollNumber: cleanRoll }),
      Auth.findOne({ rollNumber: cleanRoll }),
    ]);
    if (existingStudent || existingAuth) {
      return res.status(409).json({
        success: false,
        message: `UMS ID '${cleanRoll}' is already enrolled in the database.`,
      });
    }

    const passwordHash = await bcrypt.hash(cleanPassword, 10);
    const createdStudent = await Student.create({
      rollNumber: cleanRoll,
      name: cleanName,
      email: String(email || "").trim() || `${cleanRoll}@student.lpu.co.in`,
      department: String(department || "").trim() || "Computer Science",
      gender: targetGender,
      year: Math.min(5, Math.max(1, Number(year) || 2)),
      cgpa: Math.min(10, Math.max(0, Number(cgpa) || 8.5)),
      category: String(category || "").trim() || "General",
    });

    try {
      await Auth.create({ rollNumber: cleanRoll, passwordHash });
    } catch (authErr) {
      await Student.deleteOne({ _id: createdStudent._id }).catch(() => {});
      throw authErr;
    }

    await Notification.create({
      recipientRole: "admin",
      type: "STUDENT_ENROLLED",
      title: "New Student Enrolled",
      message: `${req.admin.email || "Warden"} enrolled ${cleanName} (${cleanRoll}, ${targetGender}).`,
      metadata: { rollNumber: cleanRoll, gender: targetGender },
    }).catch(() => {});

    res.status(201).json({
      success: true,
      message: `Enrolled ${cleanName} (${cleanRoll}) into UMS Hostel Portal.`,
      data: createdStudent,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to enroll student.",
    });
  }
});

router.use("/:rollNumber", authMiddleware);
const allowedPreferences = {
  sleepSchedule: ["Early Bird", "Night Owl", "Flexible"],
  foodPreference: ["Vegetarian", "Non-Vegetarian", "Eggetarian", "Flexible"],
  cleanliness: ["Very Clean", "Moderate", "Relaxed"],
  studyHabits: ["Quiet", "Group Study", "Flexible"],
  socialHabits: ["Introvert", "Extrovert", "Ambivert"],
  noiseTolerance: ["Low", "Moderate", "High"]
};

router.get("/:rollNumber/preferences", async (req, res) => {
  try {
    const student = await Student.findOne({
      rollNumber: req.params.rollNumber
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    res.json({
      success: true,
      data: student.roommatePreferences || {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.put("/:rollNumber/preferences", async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one preference"
      });
    }

    for (const [field, value] of Object.entries(req.body)) {
      if (!allowedPreferences[field] || !allowedPreferences[field].includes(value)) {
        return res.status(400).json({
          success: false,
          message: `Invalid value for ${field}`
        });
      }
    }

    const student = await Student.findOne({
      rollNumber: req.params.rollNumber
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    student.roommatePreferences = {
      ...student.roommatePreferences?.toObject?.(),
      ...req.body
    };

    await student.save();

    res.json({
      success: true,
      message: "Roommate preferences updated successfully",
      data: student.roommatePreferences
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get("/:rollNumber", async (req, res) => {
  try {
    const student = await Student.findOne({
      rollNumber: req.params.rollNumber
    }).select("-roommatePreferences");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.put("/:rollNumber", async (req, res) => {
  try {
    const allowedFields = [
    "name",
    "email",
    "department",
    "category"
];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid profile fields provided"
      });
    }

    const student = await Student.findOneAndUpdate(
      { rollNumber: req.params.rollNumber },
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-roommatePreferences");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    res.json({
      success: true,
      message: "Student profile updated successfully",
      data: student
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
