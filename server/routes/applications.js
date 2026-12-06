const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Application = require("../models/Application");
const Student = require("../models/Student");
const Hostel = require("../models/Hostel");
const Room = require("../models/Room");
const Bed = require("../models/Bed");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const studentOrAdminMiddleware = require("../middleware/studentOrAdminMiddleware");

// GET /api/applications
// Admin sees all applications; Student sees only their own (or 403 if ?roll= differs)
router.get("/", studentOrAdminMiddleware, async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = {};

    if (req.user && !req.admin) {
      query.studentRollNumber = req.user.rollNumber;
    }
    if (req.admin?.scopeGender) query.gender = req.admin.scopeGender;

    if (status && status !== "ALL") {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { studentRollNumber: { $regex: search, $options: "i" } },
        { studentName: { $regex: search, $options: "i" } },
        { department: { $regex: search, $options: "i" } },
        { applicationId: { $regex: search, $options: "i" } },
      ];
    }

    const applications = await Application.find(query).sort({ submittedAt: -1 }).lean();

    res.json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (err) {
    console.error("[API:Applications] Error fetching applications:", err);
    res.status(500).json({ success: false, message: "Error fetching applications." });
  }
});

// GET /api/applications/my - Authenticated student's own applications
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const roll = req.user.rollNumber;
    const apps = await Application.find({ studentRollNumber: roll }).sort({ submittedAt: -1 }).lean();
    res.json({
      success: true,
      count: apps.length,
      data: apps,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching student applications." });
  }
});

// POST /api/applications - Create new hostel application (authenticated student)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const rollFromToken = req.user.rollNumber;

    const rawRoll = rollFromToken || req.body.studentRollNumber;
    if (!rawRoll) {
      return res.status(400).json({
        success: false,
        message: "Student Registration Number (rollNumber) is required.",
      });
    }

    const normalizedRoll = String(rawRoll).trim().toUpperCase();

    let student = await Student.findOne({ rollNumber: normalizedRoll });
    if (!student && req.body.studentName && req.body.gender) {
      student = await Student.create({
        rollNumber: normalizedRoll,
        name: req.body.studentName,
        email: req.body.studentEmail || `${normalizedRoll}@student.lpu.co.in`,
        department: req.body.department || "Computer Science",
        year: Number(req.body.year) || 2,
        gender: req.body.gender,
        cgpa: Number(req.body.cgpa) || 8.0,
      });
    }

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found. Please use a registered UMS ID.",
      });
    }

    const { preferences, specialAccommodations } = req.body;

    if (!Array.isArray(preferences) || preferences.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one hostel preference must be provided.",
      });
    }

    const validRoomTypes = ["Single", "Double", "Triple", "Quad"];
    const validAcPreferences = ["AC", "Non-AC", "Either"];
    const normalizedPreferences = [];

    for (let i = 0; i < preferences.length; i++) {
      const p = preferences[i];

      if (!p || typeof p !== "object") {
        return res.status(400).json({
          success: false,
          message: `Invalid hostel preference at position ${i + 1}.`,
        });
      }

      const acPreference = p.acPreference || p.acType || "Either";
      const roomType = p.roomType || "Quad";

      if (!validRoomTypes.includes(roomType) || !validAcPreferences.includes(acPreference)) {
        return res.status(400).json({
          success: false,
          message: `Invalid room type or AC preference at position ${i + 1}.`,
        });
      }

      let hostel = null;
      if (p.hostelId && mongoose.Types.ObjectId.isValid(p.hostelId)) {
        hostel = await Hostel.findById(p.hostelId);
      }
      if (!hostel && p.hostelCode) {
        const cleanCode = p.hostelCode.replace(/^([A-Z]{2})(\d+)$/i, "$1-$2").toUpperCase();
        hostel = await Hostel.findOne({
          $or: [{ code: p.hostelCode }, { code: cleanCode }],
        });
      }

      if (!hostel) {
        return res.status(400).json({
          success: false,
          message: `Selected hostel does not exist at position ${i + 1}.`,
        });
      }

      if (hostel.genderAllowed !== "Co-ed" && hostel.genderAllowed !== student.gender) {
        return res.status(400).json({
          success: false,
          message: `Gender Policy Violation: ${hostel.name} (${hostel.code}) is for ${hostel.genderAllowed} students only, and ${student.name} is registered as ${student.gender}.`,
        });
      }

      normalizedPreferences.push({
        hostelId: hostel._id,
        hostelCode: hostel.code,
        hostelName: hostel.name,
        roomType,
        acPreference,
        priority: i + 1,
      });
    }

    // Prevent duplicate active applications
    const existingApplication = await Application.findOne({
      studentRollNumber: normalizedRoll,
      status: { $ne: "REJECTED" },
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "An active application already exists for this roll number.",
        data: { applicationId: existingApplication.applicationId },
      });
    }

    const applicationId = `APP-${new Date().getFullYear()}-${Date.now()
      .toString()
      .slice(-6)}${Math.floor(Math.random() * 10)}`;

    const submittedEmail =
      req.body.studentEmail && String(req.body.studentEmail).includes("@")
        ? String(req.body.studentEmail).trim()
        : student.email;

    if (submittedEmail && submittedEmail !== student.email) {
      student.email = submittedEmail;
      await student.save();
    }

    const bookingMode = req.body.bookingMode === "group" ? "group" : "individual";
    const friendRollNumbers = Array.isArray(req.body.friendRollNumbers)
      ? req.body.friendRollNumbers.map((r) => String(r || "").trim().toUpperCase()).filter((r) => /^\d{8}$/.test(r) && r !== normalizedRoll)
      : [];

    const newApp = await Application.create({
      applicationId,
      studentRollNumber: normalizedRoll,
      studentName: req.body.studentName?.trim() || student.name,
      studentEmail: submittedEmail,
      department: req.body.department || student.department,
      year: Number(req.body.year) || student.year,
      gender: student.gender,
      cgpa: req.body.cgpa !== undefined ? Number(req.body.cgpa) : student.cgpa,
      category: student.category || "General",
      preferences: normalizedPreferences,
      specialAccommodations: specialAccommodations || "",
      bookingMode,
      friendRollNumbers,
      status: "SUBMITTED",
      submittedAt: new Date(),
    });

    console.log(`[API:Applications] Created application ${applicationId} for ${normalizedRoll}`);

    await Notification.create({
      recipientRole: "admin",
      type: "APPLICATION_SUBMITTED",
      title: `New ${bookingMode === "group" ? "Group" : "Individual"} Application`,
      message: `${newApp.studentName} (${normalizedRoll}) submitted #${applicationId} for ${normalizedPreferences[0]?.hostelCode || "Hostel"} (${normalizedPreferences[0]?.roomType || "Room"}).`,
      metadata: { applicationId, studentRollNumber: normalizedRoll },
    }).catch(() => {});

    res.status(201).json({
      success: true,
      message: "Hostel application successfully submitted!",
      data: newApp,
    });
  } catch (err) {
    console.error("[API:Applications] Submission error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to submit application.",
    });
  }
});

// PATCH /api/applications/:id/status - Update status or allocate room/bed (Admin only)
router.patch("/:id/status", adminMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "ALLOCATED", "REJECTED"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value." });
    }

    const appDoc = await Application.findById(req.params.id);
    if (!appDoc) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }
    if (req.admin?.scopeGender && appDoc.gender !== req.admin.scopeGender) return res.status(403).json({ success: false, message: "This warden can only manage applications in their hostel wing." });

    if (status === "ALLOCATED" && appDoc.status !== "ALLOCATED") {
      const pref = (appDoc.preferences && appDoc.preferences[0]) || {};
      let hostel = null;
      if (pref.hostelId) hostel = await Hostel.findById(pref.hostelId);
      if (!hostel && pref.hostelCode) hostel = await Hostel.findOne({ code: pref.hostelCode });
      if (!hostel) hostel = await Hostel.findOne({ genderAllowed: appDoc.gender });

      if (hostel) {
        const groupSize = appDoc.bookingMode === "group" ? 1 + (appDoc.friendRollNumbers?.length || 0) : 1;
        const genderFilter = { $or: [{ occupancyGender: null }, { occupancyGender: appDoc.gender }] };
        const preferredQuery = { hostelId: hostel._id, availableBeds: { $gt: 0 }, ...genderFilter };
        if (pref.roomType) preferredQuery.roomType = pref.roomType;
        if (pref.acPreference && pref.acPreference !== "Either") preferredQuery.acType = pref.acPreference;

        // Prefer a room with enough beds for the whole group if group booking
        let room =
          groupSize > 1
            ? await Room.findOne({ ...preferredQuery, availableBeds: { $gte: groupSize } }).sort({ floor: 1, roomNumber: 1 })
            : null;
        if (!room) {
          room = await Room.findOne(preferredQuery).sort({ floor: 1, roomNumber: 1 });
        }
        if (!room) {
          room = await Room.findOne({ hostelId: hostel._id, availableBeds: { $gt: 0 }, ...genderFilter }).sort({
            floor: 1,
            roomNumber: 1,
          });
        }

        if (room) {
          if (!room.occupancyGender) {
            await Room.updateOne({ _id: room._id, occupancyGender: null }, { $set: { occupancyGender: appDoc.gender } });
          }

          const bed = await Bed.findOne({ roomId: room._id, isOccupied: false }).sort({
            bedNumber: 1,
          });
          if (bed) {
            bed.isOccupied = true;
            bed.occupiedBy = {
              rollNumber: appDoc.studentRollNumber,
              name: appDoc.studentName,
              department: appDoc.department || "LPU Student",
              gender: appDoc.gender || "Male",
            };
            await bed.save();
            await Room.findByIdAndUpdate(room._id, { $inc: { availableBeds: -1 } });
            await Hostel.findByIdAndUpdate(hostel._id, { $inc: { availableCapacity: -1 } });

            appDoc.assignedHostelId = hostel._id;
            appDoc.assignedHostelName = hostel.name;
            appDoc.assignedRoomId = room._id;
            appDoc.assignedRoomNumber = room.roomNumber;
            appDoc.assignedBedNumber = bed.bedNumber;
            appDoc.allocatedAt = new Date();

            // Allocate any pending friends linked in a Group Booking
            if (appDoc.bookingMode === "group" && Array.isArray(appDoc.friendRollNumbers) && appDoc.friendRollNumbers.length > 0) {
              for (const friendRoll of appDoc.friendRollNumbers) {
                const friendApp = await Application.findOne({
                  studentRollNumber: friendRoll,
                  status: { $in: ["SUBMITTED", "UNDER_REVIEW"] },
                });
                let friendRoom = room;
                let friendBed = await Bed.findOne({ roomId: friendRoom._id, isOccupied: false }).sort({ bedNumber: 1 });
                if (!friendBed && friendApp) {
                  friendRoom = await Room.findOne({
                    hostelId: hostel._id,
                    availableBeds: { $gt: 0 },
                    ...genderFilter,
                  }).sort({ floor: 1, roomNumber: 1 });
                  if (friendRoom) {
                    friendBed = await Bed.findOne({ roomId: friendRoom._id, isOccupied: false }).sort({ bedNumber: 1 });
                  }
                }

                if (friendApp && friendRoom && friendBed) {
                  friendBed.isOccupied = true;
                  friendBed.occupiedBy = {
                    rollNumber: friendApp.studentRollNumber,
                    name: friendApp.studentName,
                    department: friendApp.department || "LPU Student",
                    gender: friendApp.gender || appDoc.gender,
                  };
                  await friendBed.save();
                  await Room.findByIdAndUpdate(friendRoom._id, { $inc: { availableBeds: -1 } });
                  await Hostel.findByIdAndUpdate(hostel._id, { $inc: { availableCapacity: -1 } });

                  friendApp.status = "ALLOCATED";
                  friendApp.assignedHostelId = hostel._id;
                  friendApp.assignedHostelName = hostel.name;
                  friendApp.assignedRoomId = friendRoom._id;
                  friendApp.assignedRoomNumber = friendRoom.roomNumber;
                  friendApp.assignedBedNumber = friendBed.bedNumber;
                  friendApp.allocatedAt = new Date();
                  await friendApp.save();
                }
              }
            }
          }
        }
      }
    }

    appDoc.status = status;
    await appDoc.save();

    if (["ALLOCATED", "REJECTED", "UNDER_REVIEW"].includes(status)) {
      await Notification.create({
        recipientRole: "student",
        recipientRoll: appDoc.studentRollNumber,
        type:
          status === "ALLOCATED"
            ? "APPLICATION_ALLOCATED"
            : status === "REJECTED"
            ? "APPLICATION_REJECTED"
            : "INFO",
        title:
          status === "ALLOCATED"
            ? "Room Allotted!"
            : status === "REJECTED"
            ? "Application Rejected"
            : "Application Under Review",
        message:
          status === "ALLOCATED"
            ? `Your application #${appDoc.applicationId} is allotted: ${appDoc.assignedHostelName} · Room ${appDoc.assignedRoomNumber} · Bed #${appDoc.assignedBedNumber}.`
            : status === "REJECTED"
            ? `Your application #${appDoc.applicationId} was rejected by Warden.`
            : `Your application #${appDoc.applicationId} is now under Warden review.`,
        metadata: { applicationId: appDoc.applicationId, status },
      }).catch(() => {});
    }

    res.json({
      success: true,
      message: `Status updated to ${status}`,
      data: appDoc,
    });
  } catch (err) {
    console.error("[API:Applications] Status update error:", err);
    res.status(500).json({ success: false, message: "Error updating status." });
  }
});

// GET /api/applications/:id/allotment-pass — Week 13 Official Digital Hostel Allotment Letter & QR Pass
router.get("/:id/allotment-pass", studentOrAdminMiddleware, async (req, res) => {
  try {
    const paramId = req.params.id;
    let appDoc = null;
    if (mongoose.Types.ObjectId.isValid(paramId)) {
      appDoc = await Application.findById(paramId).lean();
    }
    if (!appDoc) {
      appDoc = await Application.findOne({
        $or: [{ applicationId: paramId }, { studentRollNumber: paramId }],
      })
        .sort({ submittedAt: -1 })
        .lean();
    }

    if (!appDoc) {
      return res.status(404).json({
        success: false,
        message: "Application record not found for Allotment Pass generation.",
      });
    }

    if (req.user && !req.admin && String(appDoc.studentRollNumber) !== String(req.user.rollNumber)) {
      return res.status(403).json({
        success: false,
        code: "FORBIDDEN",
        message: "You are not authorized to access another student's allotment pass.",
      });
    }

    const pref = (appDoc.preferences && appDoc.preferences[0]) || {};
    const hostelCode = pref.hostelCode || (appDoc.gender === "Female" ? "GH-1" : "BH-1");
    const hostelName = appDoc.assignedHostelName || pref.hostelName || (appDoc.gender === "Female" ? "Girls Hostel 1" : "Boys Hostel 1");
    const roomNumber = appDoc.assignedRoomNumber || "101";
    const bedNumber = appDoc.assignedBedNumber || 1;
    const roomType = pref.roomType || "Double";
    const acPreference = pref.acPreference || "AC";

    const feeMap = {
      Single: acPreference === "AC" ? 135000 : 105000,
      Double: acPreference === "AC" ? 95000 : 75000,
      Triple: acPreference === "AC" ? 82000 : 64000,
      Quad: acPreference === "AC" ? 72000 : 56000,
    };
    const hostelAnnualFee = feeMap[roomType] || 95000;
    const messFee = 42000;
    const securityDeposit = 5000;

    const crypto = require("crypto");
    const verificationToken =
      "LPU-QR-2026-" +
      crypto
        .createHash("sha256")
        .update(`${appDoc.applicationId}:${appDoc.studentRollNumber}:${hostelCode}:${roomNumber}`)
        .digest("hex")
        .slice(0, 12)
        .toUpperCase();

    res.json({
      success: true,
      data: {
        passNumber: `LPU-PASS-${appDoc.applicationId}`,
        verificationToken,
        qrPayload: JSON.stringify({
          pass: `LPU-PASS-${appDoc.applicationId}`,
          roll: appDoc.studentRollNumber,
          name: appDoc.studentName,
          hostel: hostelCode,
          room: roomNumber,
          bed: bedNumber,
          status: appDoc.status,
          token: verificationToken,
        }),
        university: "Lovely Professional University, Phagwara, Punjab",
        session: "Academic Session 2026-27",
        student: {
          name: appDoc.studentName,
          rollNumber: appDoc.studentRollNumber,
          email: appDoc.studentEmail,
          gender: appDoc.gender,
          department: appDoc.department,
          year: appDoc.year,
          cgpa: appDoc.cgpa,
        },
        allotment: {
          applicationId: appDoc.applicationId,
          status: appDoc.status,
          hostelCode,
          hostelName,
          roomNumber,
          bedNumber: `Bed #${bedNumber}`,
          roomType: `${acPreference} ${roomType} Seater`,
          allocatedAt: appDoc.allocatedAt || appDoc.submittedAt || new Date().toISOString(),
        },
        feeReceipt: {
          receiptNumber: `LPU-FEE-${String(appDoc.studentRollNumber).slice(-4)}-2026`,
          hostelAnnualFee,
          messFee,
          securityDeposit,
          totalPayable: hostelAnnualFee + messFee + securityDeposit,
          paymentStatus: appDoc.status === "ALLOCATED" ? "VERIFIED & ALLOTTED" : "PROVISIONAL",
        },
        issuedBy: "Office of the Chief Warden, Division of Residential Services, LPU",
        issuedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error("[API:Applications:AllotmentPass] Error:", err);
    res.status(500).json({ success: false, message: "Error generating allotment pass." });
  }
});

// PATCH /api/applications/:id/cancel — Student cancels their pending application
router.patch("/:id/cancel", authMiddleware, async (req, res) => {
  try {
    const rollNumber = String(req.user.rollNumber || "").trim().toUpperCase();
    const paramId = req.params.id;
    const query = mongoose.Types.ObjectId.isValid(paramId)
      ? { _id: paramId, studentRollNumber: rollNumber }
      : { applicationId: paramId, studentRollNumber: rollNumber };

    const appDoc = await Application.findOne(query);
    if (!appDoc) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }
    if (!["SUBMITTED", "UNDER_REVIEW", "DRAFT"].includes(appDoc.status)) {
      return res.status(409).json({
        success: false,
        message: `Cannot cancel an application with status ${appDoc.status}.`,
      });
    }

    appDoc.status = "CANCELLED";
    await appDoc.save();

    return res.json({
      success: true,
      message: `Application ${appDoc.applicationId} cancelled.`,
      data: appDoc,
    });
  } catch (err) {
    console.error("[API:Applications:Cancel] Error:", err);
    return res.status(500).json({ success: false, message: "Failed to cancel application." });
  }
});

module.exports = router;
