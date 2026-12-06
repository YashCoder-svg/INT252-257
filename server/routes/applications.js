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
      status: { $nin: ["REJECTED", "CANCELLED", "WITHDRAWN", "DRAFT"] },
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
      documents: Array.isArray(req.body.documents) ? req.body.documents : [],
      status: "SUBMITTED",
      auditLogs: [{ action: "SUBMITTED", actor: normalizedRoll, note: "Application submitted by student", timestamp: new Date() }],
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
    const allowed = ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "CORRECTION_REQUIRED", "WAITLISTED", "ALLOCATED", "REJECTED", "WITHDRAWN"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value." });
    }

    const appDoc = await Application.findById(req.params.id);
    if (!appDoc) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }
    if (req.admin?.scopeGender && appDoc.gender !== req.admin.scopeGender) return res.status(403).json({ success: false, message: "This warden can only manage applications in their hostel wing." });

    // If an already ALLOCATED application is rejected or reopened, release its bed & capacity cleanly
    if (appDoc.status === "ALLOCATED" && status !== "ALLOCATED" && appDoc.assignedRoomId) {
      await Bed.updateMany(
        { roomId: appDoc.assignedRoomId, "occupiedBy.rollNumber": appDoc.studentRollNumber },
        { $set: { isOccupied: false }, $unset: { occupiedBy: 1 } }
      );
      await Room.findByIdAndUpdate(appDoc.assignedRoomId, { $inc: { availableBeds: 1 } });
      if (appDoc.assignedHostelId) {
        await Hostel.findByIdAndUpdate(appDoc.assignedHostelId, { $inc: { availableCapacity: 1 } });
      }
      const rem = await Bed.countDocuments({ roomId: appDoc.assignedRoomId, isOccupied: true });
      if (rem === 0) await Room.updateOne({ _id: appDoc.assignedRoomId }, { $set: { occupancyGender: null } });
      appDoc.assignedHostelId = null;
      appDoc.assignedHostelName = "";
      appDoc.assignedRoomId = null;
      appDoc.assignedRoomNumber = "";
      appDoc.assignedBedNumber = "";
      appDoc.assignedFloor = null;
      appDoc.assignedRoomType = "";
      appDoc.assignedAcType = "";
      appDoc.allotmentSource = "";
      appDoc.allocatedAt = null;
    }

    if (status === "REJECTED" && typeof req.body.rejectionReason === "string") {
      appDoc.rejectionReason = req.body.rejectionReason.trim();
    }

    if (status === "ALLOCATED" && appDoc.status !== "ALLOCATED") {
      const pref = (appDoc.preferences && appDoc.preferences[0]) || {};
      let preferredHostel = null;
      if (pref.hostelId) preferredHostel = await Hostel.findById(pref.hostelId);
      if (!preferredHostel && pref.hostelCode) preferredHostel = await Hostel.findOne({ code: pref.hostelCode });

      const eligibleHostels = await Hostel.find({
        $or: [{ genderAllowed: appDoc.gender }, { genderAllowed: "Co-ed" }],
      }).lean();
      const orderedHostels = preferredHostel
        ? [preferredHostel, ...eligibleHostels.filter((h) => String(h._id) !== String(preferredHostel._id))]
        : eligibleHostels;

      const groupSize = appDoc.bookingMode === "group" ? 1 + (appDoc.friendRollNumbers?.length || 0) : 1;
      const genderFilter = { $or: [{ occupancyGender: null }, { occupancyGender: appDoc.gender }] };
      const activeRoomFilter = { isUnderMaintenance: { $ne: true }, isBlocked: { $ne: true } };

      let hostel = null;
      let room = null;
      let usedFallbackHostel = false;

      // Pass 1: Preferred hostel + exact category; then fallback hostels with same category
      for (let i = 0; i < orderedHostels.length; i++) {
        const cand = orderedHostels[i];
        const q = { hostelId: cand._id, availableBeds: { $gt: 0 }, ...activeRoomFilter, ...genderFilter };
        if (pref.roomType) q.roomType = pref.roomType;
        if (pref.acPreference && pref.acPreference !== "Either") q.acType = pref.acPreference;
        let found = groupSize > 1 ? await Room.findOne({ ...q, availableBeds: { $gte: groupSize } }).sort({ floor: 1, roomNumber: 1 }) : null;
        if (!found) found = await Room.findOne(q).sort({ floor: 1, roomNumber: 1 });
        if (found) {
          hostel = cand;
          room = found;
          usedFallbackHostel = preferredHostel ? String(cand._id) !== String(preferredHostel._id) : false;
          break;
        }
      }

      // Pass 2: Any available room across preferred then fallback hostels
      if (!room) {
        for (let i = 0; i < orderedHostels.length; i++) {
          const cand = orderedHostels[i];
          const found = await Room.findOne({ hostelId: cand._id, availableBeds: { $gt: 0 }, ...activeRoomFilter, ...genderFilter }).sort({ floor: 1, roomNumber: 1 });
          if (found) {
            hostel = cand;
            room = found;
            usedFallbackHostel = preferredHostel ? String(cand._id) !== String(preferredHostel._id) : false;
            break;
          }
        }
      }

      if (hostel && room) {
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
            appDoc.assignedFloor = room.floor;
            appDoc.assignedRoomType = room.roomType;
            appDoc.assignedAcType = room.acType;
            appDoc.allotmentSource = usedFallbackHostel ? "Manual Allocation (Alternate Hostel Fallback)" : "Manual Warden Allocation";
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
    appDoc.auditLogs = appDoc.auditLogs || [];
    appDoc.auditLogs.push({
      action: status,
      actor: req.admin?.email || "Warden",
      note: status === "REJECTED" ? (appDoc.rejectionReason || "Rejected by Warden") : `Status changed to ${status}`,
      timestamp: new Date(),
    });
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
    appDoc.auditLogs = appDoc.auditLogs || [];
    appDoc.auditLogs.push({ action: "CANCELLED", actor: rollNumber, note: "Cancelled by student", timestamp: new Date() });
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

// POST /api/applications/draft — Save or update a draft application
router.post("/draft", authMiddleware, async (req, res) => {
  try {
    const roll = String(req.user.rollNumber || "").trim().toUpperCase();
    const student = await Student.findOne({ rollNumber: roll }).lean();
    if (!student) return res.status(404).json({ success: false, message: "Student not found." });

    let draft = await Application.findOne({ studentRollNumber: roll, status: "DRAFT" });
    const prefs = Array.isArray(req.body.preferences) && req.body.preferences.length > 0
      ? req.body.preferences
      : [{ hostelCode: student.gender === "Female" ? "GH-1" : "BH-1", hostelName: student.gender === "Female" ? "Girls Hostel 1" : "Boys Hostel 1", roomType: "Double", acPreference: "AC", priority: 1 }];

    if (!draft) {
      draft = await Application.create({
        applicationId: `DRAFT-${roll}-${Date.now().toString().slice(-5)}`,
        studentRollNumber: roll,
        studentName: req.body.studentName || student.name,
        studentEmail: req.body.studentEmail || student.email,
        department: req.body.department || student.department,
        year: Number(req.body.year) || student.year,
        gender: student.gender,
        cgpa: req.body.cgpa !== undefined ? Number(req.body.cgpa) : student.cgpa,
        category: student.category || "General",
        preferences: prefs,
        specialAccommodations: req.body.specialAccommodations || "",
        bookingMode: req.body.bookingMode === "group" ? "group" : "individual",
        friendRollNumbers: Array.isArray(req.body.friendRollNumbers) ? req.body.friendRollNumbers : [],
        documents: Array.isArray(req.body.documents) ? req.body.documents : [],
        status: "DRAFT",
        auditLogs: [{ action: "DRAFT_SAVED", actor: roll, note: "Application saved as draft", timestamp: new Date() }],
      });
    } else {
      draft.preferences = prefs;
      if (req.body.specialAccommodations !== undefined) draft.specialAccommodations = req.body.specialAccommodations;
      if (req.body.bookingMode) draft.bookingMode = req.body.bookingMode === "group" ? "group" : "individual";
      if (Array.isArray(req.body.friendRollNumbers)) draft.friendRollNumbers = req.body.friendRollNumbers;
      if (Array.isArray(req.body.documents)) draft.documents = req.body.documents;
      draft.auditLogs.push({ action: "DRAFT_UPDATED", actor: roll, note: "Draft auto-saved", timestamp: new Date() });
      await draft.save();
    }

    res.json({ success: true, message: "Draft saved successfully.", data: draft });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to save draft." });
  }
});

// POST /api/applications/:id/withdraw — Student withdraws application (releases bed if allocated)
router.post("/:id/withdraw", authMiddleware, async (req, res) => {
  try {
    const roll = String(req.user.rollNumber || "").trim().toUpperCase();
    const paramId = req.params.id;
    const query = mongoose.Types.ObjectId.isValid(paramId)
      ? { _id: paramId, studentRollNumber: roll }
      : { applicationId: paramId, studentRollNumber: roll };
    const appDoc = await Application.findOne(query);
    if (!appDoc) return res.status(404).json({ success: false, message: "Application not found." });

    if (appDoc.status === "ALLOCATED" && appDoc.assignedRoomId) {
      await Bed.updateMany(
        { roomId: appDoc.assignedRoomId, "occupiedBy.rollNumber": roll },
        { $set: { isOccupied: false }, $unset: { occupiedBy: 1 } }
      );
      await Room.findByIdAndUpdate(appDoc.assignedRoomId, { $inc: { availableBeds: 1 } });
      if (appDoc.assignedHostelId) {
        await Hostel.findByIdAndUpdate(appDoc.assignedHostelId, { $inc: { availableCapacity: 1 } });
      }
      const remainingOccupied = await Bed.countDocuments({ roomId: appDoc.assignedRoomId, isOccupied: true });
      if (remainingOccupied === 0) {
        await Room.updateOne({ _id: appDoc.assignedRoomId }, { $set: { occupancyGender: null } });
      }
    }

    appDoc.status = "WITHDRAWN";
    appDoc.auditLogs = appDoc.auditLogs || [];
    appDoc.auditLogs.push({
      action: "WITHDRAWN",
      actor: roll,
      note: req.body.reason || "Withdrawn by student",
      timestamp: new Date(),
    });
    await appDoc.save();

    await Notification.create({
      recipientRole: "admin",
      type: "APPLICATION_WITHDRAWN",
      title: "Application Withdrawn",
      message: `${appDoc.studentName} (${roll}) withdrew application #${appDoc.applicationId}.`,
    }).catch(() => {});

    res.json({ success: true, message: "Application withdrawn successfully.", data: appDoc });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to withdraw application." });
  }
});

// POST /api/applications/:id/edit-request — Student requests edit/correction
router.post("/:id/edit-request", authMiddleware, async (req, res) => {
  try {
    const roll = String(req.user.rollNumber || "").trim().toUpperCase();
    const paramId = req.params.id;
    const query = mongoose.Types.ObjectId.isValid(paramId)
      ? { _id: paramId, studentRollNumber: roll }
      : { applicationId: paramId, studentRollNumber: roll };
    const appDoc = await Application.findOne(query);
    if (!appDoc) return res.status(404).json({ success: false, message: "Application not found." });

    const note = String(req.body.note || req.body.correctionNote || "").trim();
    if (!note) return res.status(400).json({ success: false, message: "Please describe what needs to be edited." });

    appDoc.correctionNote = note;
    if (req.body.specialAccommodations !== undefined) appDoc.specialAccommodations = req.body.specialAccommodations;
    appDoc.auditLogs = appDoc.auditLogs || [];
    appDoc.auditLogs.push({ action: "EDIT_REQUESTED", actor: roll, note, timestamp: new Date() });
    await appDoc.save();

    await Notification.create({
      recipientRole: "admin",
      type: "EDIT_REQUEST",
      title: "Application Edit Request",
      message: `${appDoc.studentName} (${roll}) requested an edit on #${appDoc.applicationId}: ${note}`,
    }).catch(() => {});

    res.json({ success: true, message: "Edit request submitted to Warden.", data: appDoc });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to submit edit request." });
  }
});

// POST /api/applications/:id/check-in — Digital Check-In after hostel allocation
router.post("/:id/check-in", authMiddleware, async (req, res) => {
  try {
    const roll = String(req.user.rollNumber || "").trim().toUpperCase();
    const paramId = req.params.id;
    const query = mongoose.Types.ObjectId.isValid(paramId)
      ? { _id: paramId, studentRollNumber: roll }
      : { applicationId: paramId, studentRollNumber: roll };
    const appDoc = await Application.findOne(query);
    if (!appDoc) return res.status(404).json({ success: false, message: "Application not found." });
    if (appDoc.status !== "ALLOCATED") {
      return res.status(400).json({ success: false, message: "Digital check-in is available only after room allocation." });
    }

    appDoc.checkedIn = true;
    appDoc.checkedInAt = new Date();
    appDoc.auditLogs = appDoc.auditLogs || [];
    appDoc.auditLogs.push({ action: "DIGITAL_CHECK_IN", actor: roll, note: `Checked into ${appDoc.assignedHostelName} Room ${appDoc.assignedRoomNumber}`, timestamp: new Date() });
    await appDoc.save();

    res.json({ success: true, message: "Digital check-in completed!", data: appDoc });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to complete digital check-in." });
  }
});

// PATCH /api/applications/:id/verify-document — Admin verifies or rejects a student's document
router.patch("/:id/verify-document", adminMiddleware, async (req, res) => {
  try {
    const appDoc = await Application.findById(req.params.id);
    if (!appDoc) return res.status(404).json({ success: false, message: "Application not found." });
    if (req.admin?.scopeGender && appDoc.gender !== req.admin.scopeGender) {
      return res.status(403).json({ success: false, message: "Scoped to your wing only." });
    }

    const { docIndex, status, remarks } = req.body;
    if (!["VERIFIED", "REJECTED", "PENDING"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid document status." });
    }

    if (!appDoc.documents || appDoc.documents.length === 0) {
      appDoc.documents = [{ docType: "University ID & Admission Proof", fileName: `${appDoc.studentRollNumber}_ID.pdf`, status }];
    } else if (typeof docIndex === "number" && appDoc.documents[docIndex]) {
      appDoc.documents[docIndex].status = status;
      appDoc.documents[docIndex].remarks = remarks || "";
      appDoc.documents[docIndex].verifiedBy = req.admin?.email || "Warden";
      appDoc.documents[docIndex].verifiedAt = new Date();
    } else {
      appDoc.documents.forEach((d) => {
        d.status = status;
        d.remarks = remarks || "";
        d.verifiedBy = req.admin?.email || "Warden";
        d.verifiedAt = new Date();
      });
    }

    appDoc.auditLogs = appDoc.auditLogs || [];
    appDoc.auditLogs.push({ action: `DOC_${status}`, actor: req.admin?.email || "Warden", note: remarks || `Documents marked ${status}`, timestamp: new Date() });
    await appDoc.save();

    res.json({ success: true, message: `Document(s) marked ${status}.`, data: appDoc });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update document verification." });
  }
});

// PATCH /api/applications/:id/priority — Admin sets priority score or requests correction
router.patch("/:id/priority", adminMiddleware, async (req, res) => {
  try {
    const appDoc = await Application.findById(req.params.id);
    if (!appDoc) return res.status(404).json({ success: false, message: "Application not found." });
    if (req.admin?.scopeGender && appDoc.gender !== req.admin.scopeGender) {
      return res.status(403).json({ success: false, message: "Scoped to your wing only." });
    }

    if (req.body.priorityScore !== undefined) appDoc.priorityScore = Number(req.body.priorityScore) || 0;
    if (req.body.correctionNote !== undefined) {
      appDoc.correctionNote = String(req.body.correctionNote || "").trim();
      if (req.body.requestCorrection) appDoc.status = "CORRECTION_REQUIRED";
    }
    appDoc.auditLogs = appDoc.auditLogs || [];
    appDoc.auditLogs.push({
      action: req.body.requestCorrection ? "CORRECTION_REQUESTED" : "PRIORITY_UPDATED",
      actor: req.admin?.email || "Warden",
      note: req.body.correctionNote || `Priority set to ${appDoc.priorityScore}`,
      timestamp: new Date(),
    });
    await appDoc.save();

    if (req.body.requestCorrection) {
      await Notification.create({
        recipientRole: "student",
        recipientRoll: appDoc.studentRollNumber,
        type: "CORRECTION_REQUIRED",
        title: "Application Correction Requested",
        message: `Warden requested a correction on #${appDoc.applicationId}: ${appDoc.correctionNote}`,
      }).catch(() => {});
    }

    res.json({ success: true, message: "Application updated.", data: appDoc });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update priority/correction." });
  }
});

// POST /api/applications/bulk-action — Bulk approve, verify docs, or send notifications
router.post("/bulk-action", adminMiddleware, async (req, res) => {
  try {
    const { action, applicationIds, message, title } = req.body;
    if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
      return res.status(400).json({ success: false, message: "Select at least one application." });
    }

    const filter = { _id: { $in: applicationIds } };
    if (req.admin?.scopeGender) filter.gender = req.admin.scopeGender;
    const apps = await Application.find(filter);

    let updated = 0;
    for (const appDoc of apps) {
      if (action === "VERIFY_DOCS") {
        if (!appDoc.documents || appDoc.documents.length === 0) {
          appDoc.documents = [{ docType: "University ID & Admission Proof", fileName: `${appDoc.studentRollNumber}_ID.pdf`, status: "VERIFIED", verifiedBy: req.admin?.email || "Warden", verifiedAt: new Date() }];
        } else {
          appDoc.documents.forEach((d) => {
            d.status = "VERIFIED";
            d.verifiedBy = req.admin?.email || "Warden";
            d.verifiedAt = new Date();
          });
        }
        appDoc.auditLogs.push({ action: "BULK_DOC_VERIFIED", actor: req.admin?.email || "Warden", timestamp: new Date() });
        await appDoc.save();
        updated++;
      } else if (action === "APPROVE_REVIEW") {
        if (["SUBMITTED", "CORRECTION_REQUIRED"].includes(appDoc.status)) {
          appDoc.status = "UNDER_REVIEW";
          appDoc.auditLogs.push({ action: "BULK_APPROVED_FOR_ALLOCATION", actor: req.admin?.email || "Warden", timestamp: new Date() });
          await appDoc.save();
          updated++;
        }
      } else if (action === "NOTIFY") {
        await Notification.create({
          recipientRole: "student",
          recipientRoll: appDoc.studentRollNumber,
          type: "ADMIN_NOTICE",
          title: title || "Notice from Hostel Warden",
          message: message || "Please check your hostel application status in the portal.",
        }).catch(() => {});
        updated++;
      }
    }

    res.json({ success: true, message: `Bulk action ${action} applied to ${updated} application(s).`, updated });
  } catch (err) {
    res.status(500).json({ success: false, message: "Bulk action failed." });
  }
});

// GET /api/applications/duplicates — Detect duplicate applications by rollNumber or email
router.get("/duplicates", adminMiddleware, async (req, res) => {
  try {
    const filter = {};
    if (req.admin?.scopeGender) filter.gender = req.admin.scopeGender;
    const apps = await Application.find(filter).lean();

    const byRoll = {};
    for (const a of apps) {
      const r = a.studentRollNumber;
      if (!byRoll[r]) byRoll[r] = [];
      byRoll[r].push(a);
    }

    const duplicates = Object.entries(byRoll)
      .filter(([, list]) => list.length > 1)
      .map(([rollNumber, list]) => ({
        rollNumber,
        count: list.length,
        applications: list.map((a) => ({
          _id: a._id,
          applicationId: a.applicationId,
          studentName: a.studentName,
          status: a.status,
          submittedAt: a.submittedAt,
        })),
      }));

    res.json({ success: true, count: duplicates.length, data: duplicates });
  } catch (err) {
    res.status(500).json({ success: false, message: "Duplicate check failed." });
  }
});

module.exports = router;
