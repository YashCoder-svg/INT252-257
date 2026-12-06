const express = require("express");
const router = express.Router();
const FriendRequest = require("../models/FriendRequest");
const RoommateProfile = require("../models/RoommateProfile");
const Application = require("../models/Application");
const Room = require("../models/Room");
const Student = require("../models/Student");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

let groupBookings = [];

// GET /api/friend-requests/admin — Admin Roommate Matching Management
router.get("/admin", adminMiddleware, async (req, res) => {
  try {
    let requests = await FriendRequest.find({}).sort({ createdAt: -1 }).lean();
    if (req.admin.scopeGender) {
      const scopedStudents = await Student.find({ gender: req.admin.scopeGender }).select("rollNumber").lean();
      const scopedRolls = new Set(scopedStudents.map((s) => String(s.rollNumber).toUpperCase()));
      requests = requests.filter((r) => scopedRolls.has(String(r.fromRollNumber).toUpperCase()) && scopedRolls.has(String(r.toRollNumber).toUpperCase()));
    }
    const rolls = Array.from(
      new Set(requests.flatMap((r) => [r.fromRollNumber, r.toRollNumber]).filter(Boolean))
    );

    const [profiles, apps] = await Promise.all([
      RoommateProfile.find({ studentRoll: { $in: rolls } }).lean(),
      Application.find({
        studentRollNumber: { $in: rolls },
        status: { $ne: "CANCELLED" },
      })
        .sort({ submittedAt: -1 })
        .lean(),
    ]);

    const roomIds = apps.map((a) => a.assignedRoomId).filter(Boolean);
    const rooms = roomIds.length
      ? await Room.find({ _id: { $in: roomIds } }).lean()
      : [];
    const roomById = {};
    rooms.forEach((r) => { roomById[String(r._id)] = r; });

    const appSummary = (a) => {
      if (!a) return null;
      const room = a.assignedRoomId ? roomById[String(a.assignedRoomId)] : null;
      return {
        status: a.status,
        roomId: a.assignedRoomId ? String(a.assignedRoomId) : null,
        hostelName: a.assignedHostelName || "",
        roomNumber: a.assignedRoomNumber || "",
        bedNumber: a.assignedBedNumber || "",
        floor: a.assignedFloor ?? room?.floor ?? null,
        category: a.assignedRoomType || room?.roomType || a.preferences?.[0]?.roomType || "",
        acType: a.assignedAcType || room?.acType || a.preferences?.[0]?.acPreference || "",
        allotmentSource: a.allotmentSource || "",
        allottedAt: a.allocatedAt || null,
      };
    };

    const profileMap = {};
    profiles.forEach((p) => {
      profileMap[String(p.studentRoll).toUpperCase()] = p;
    });
    const appMap = {};
    apps.forEach((a) => {
      const k = String(a.studentRollNumber).toUpperCase();
      if (!appMap[k]) appMap[k] = a;
    });

    const enriched = requests.map((r) => {
      const fromApplication = appMap[r.fromRollNumber] || null;
      const toApplication = appMap[r.toRollNumber] || null;
      const fromLive = appSummary(fromApplication);
      const toLive = appSummary(toApplication);
      const bothAllotted =
        fromLive?.status === "ALLOCATED" && toLive?.status === "ALLOCATED";
      const sameRoom =
        bothAllotted &&
        fromLive.roomId &&
        toLive.roomId &&
        fromLive.roomId === toLive.roomId;
      return {
        ...r,
        fromProfile: profileMap[r.fromRollNumber] || null,
        toProfile: profileMap[r.toRollNumber] || null,
        fromApplication,
        toApplication,
        liveAllocation: {
          from: fromLive,
          to: toLive,
          bothAllotted,
          sameRoom,
          hostelName: sameRoom ? fromLive.hostelName : null,
          roomNumber: sameRoom ? fromLive.roomNumber : null,
          category: sameRoom ? fromLive.category : null,
          acType: sameRoom ? fromLive.acType : null,
          allotmentSource: sameRoom ? fromLive.allotmentSource : null,
        },
        liveStatus: sameRoom
          ? "allocated"
          : bothAllotted
          ? "allotted-separately"
          : ["accepted", "allocated", "rejected", "pending"].includes(r.status)
          ? r.status
          : "pending",
      };
    });

    res.json({ success: true, data: enriched });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to load matching requests." });
  }
});

// POST /api/friend-requests/send (Student)
router.post("/send", authMiddleware, async (req, res) => {
  try {
    const { fromStudent, toStudent, receiverRollNumber, message, compatibilityScore } = req.body;
    const fromRoll = String(fromStudent?.rollNumber || req.user.rollNumber || "").trim().toUpperCase();
    const fromName = fromStudent?.name || req.body.senderName || req.user.name || "LPU Student";

    if (fromRoll !== String(req.user.rollNumber || "").trim().toUpperCase()) {
      return res.status(403).json({
        success: false,
        message: "You can only send pairing invites from your own UMS Roll Number.",
      });
    }

    const toRoll = String(toStudent?.rollNumber || receiverRollNumber || "").trim().toUpperCase();
    if (!fromRoll || !toRoll) {
      return res.status(400).json({
        success: false,
        message: "Both sender and receiver roll numbers are required.",
      });
    }
    if (fromRoll === toRoll) {
      return res.status(400).json({
        success: false,
        code: "SELF_INVITE_FORBIDDEN",
        message: "You cannot send a roommate pairing invite to your own Registration Number.",
      });
    }

    const existing = await FriendRequest.findOne({
      $or: [
        { fromRollNumber: fromRoll, toRollNumber: toRoll },
        { fromRollNumber: toRoll, toRollNumber: fromRoll },
      ],
      status: { $in: ["pending", "accepted", "allocated"] },
    });
    if (existing) {
      return res.json({
        success: true,
        message: `Matching request already exists (${existing.status}).`,
        data: existing,
      });
    }

    const toDoc =
      (await Student.findOne({ rollNumber: toRoll }).lean()) ||
      (await RoommateProfile.findOne({ studentRoll: toRoll }).lean());
    const toName = toStudent?.name || req.body.receiverName || toDoc?.name || toDoc?.studentName || "Matched Roommate";

    const created = await FriendRequest.create({
      pairingToken: `LPU-PAIR-${Date.now().toString().slice(-6)}`,
      fromRollNumber: fromRoll,
      fromName,
      toRollNumber: toRoll,
      toName,
      message: message || `${fromName} wants to be your roommate!`,
      compatibilityScore: Number(compatibilityScore) || 88,
      status: "pending",
    });

    await Notification.create({
      recipientRole: "student",
      recipientRoll: toRoll,
      type: "MATCH_INVITE",
      title: "New Roommate Matching Request",
      message: `${fromName} (${fromRoll}) sent you a roommate matching invite.`,
      metadata: { pairingToken: created.pairingToken, fromRoll },
    }).catch(() => {});

    await Notification.create({
      recipientRole: "admin",
      type: "MATCH_INVITE",
      title: "New Roommate Match Request",
      message: `${fromName} (${fromRoll}) requested to pair with ${toName} (${toRoll}).`,
    }).catch(() => {});

    res.status(201).json({
      success: true,
      message: "Roommate pairing invite sent successfully",
      data: created,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error sending friend request",
      error: error.message,
    });
  }
});

// GET /api/friend-requests/received/:rollNumber
router.get("/received/:rollNumber", authMiddleware, async (req, res) => {
  try {
    const roll = String(req.params.rollNumber || "").trim().toUpperCase();
    const received = await FriendRequest.find({
      toRollNumber: roll,
      status: { $in: ["pending", "accepted", "allocated"] },
    })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: received });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching friend requests" });
  }
});

// GET /api/friend-requests/sent/:rollNumber
router.get("/sent/:rollNumber", authMiddleware, async (req, res) => {
  try {
    const roll = String(req.params.rollNumber || "").trim().toUpperCase();
    const sent = await FriendRequest.find({ fromRollNumber: roll }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: sent });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching sent requests" });
  }
});

// PATCH /api/friend-requests/:id/:action (Student accepts or rejects)
router.patch("/:id/:action", authMiddleware, async (req, res) => {
  try {
    const { id, action } = req.params;
    if (!["accept", "reject"].includes(action)) {
      return res.status(400).json({ success: false, message: "Action must be accept or reject." });
    }
    const request = await FriendRequest.findById(id);
    if (!request) {
      return res.status(404).json({ success: false, message: "Matching request not found." });
    }

    const callerRoll = String(req.user.rollNumber || "").trim().toUpperCase();
    if (callerRoll !== request.toRollNumber && callerRoll !== request.fromRollNumber) {
      return res.status(403).json({ success: false, message: "Not authorized to respond to this match." });
    }

    request.status = action === "accept" ? "accepted" : "rejected";
    await request.save();

    if (action === "accept") {
      groupBookings.push({
        id: Date.now().toString(),
        students: [
          { rollNumber: request.fromRollNumber, name: request.fromName },
          { rollNumber: request.toRollNumber, name: request.toName },
        ],
        createdAt: new Date(),
        status: "active",
      });
    }

    await Notification.create({
      recipientRole: "student",
      recipientRoll: request.fromRollNumber,
      type: "MATCH_ACCEPTED",
      title: action === "accept" ? "Roommate Match Accepted!" : "Roommate Match Declined",
      message:
        action === "accept"
          ? `${request.toName} (${request.toRollNumber}) accepted your roommate match! Both applications are now linked for joint Warden allotment.`
          : `${request.toName} (${request.toRollNumber}) declined the roommate matching request.`,
    }).catch(() => {});

    if (action === "accept") {
      await Notification.create({
        recipientRole: "admin",
        type: "MATCH_ACCEPTED",
        title: "Mutually Confirmed Roommate Match",
        message: `${request.fromRollNumber} & ${request.toRollNumber} mutually confirmed roommate pairing. Ready for joint room allotment.`,
      }).catch(() => {});
    }

    res.json({
      success: true,
      message: `Roommate request ${action}ed successfully`,
      data: request,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating friend request" });
  }
});

// POST /api/friend-requests/group
router.post("/group", authMiddleware, async (req, res) => {
  try {
    const { students, preferences } = req.body;
    const group = {
      id: Date.now().toString(),
      students: students || [],
      preferences: preferences || [],
      createdAt: new Date(),
      status: "active",
    };
    groupBookings.push(group);
    res.status(201).json({ success: true, message: "Group booking created successfully", data: group });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error creating group booking" });
  }
});

// GET /api/friend-requests/groups/:rollNumber
router.get("/groups/:rollNumber", authMiddleware, async (req, res) => {
  try {
    const { rollNumber } = req.params;
    const myGroups = groupBookings.filter((group) =>
      (group.students || []).some((s) => s?.rollNumber === rollNumber)
    );
    res.json({ success: true, data: myGroups });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching groups" });
  }
});

module.exports = router;
