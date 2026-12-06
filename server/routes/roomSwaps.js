const express = require("express");
const router = express.Router();
const RoomSwap = require("../models/RoomSwap");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const studentOrAdminMiddleware = require("../middleware/studentOrAdminMiddleware");
const Notification = require("../models/Notification");

// @route   GET /api/room-swaps
// @desc    Get room swap requests (Admin sees all; Student sees only own)
// @access  Private (Student or Admin)
router.get("/", studentOrAdminMiddleware, async (req, res) => {
  try {
    const { status, roll, gender } = req.query;
    let filter = {};
    
    if (status) filter.status = status;
    if (req.user && !req.admin) {
      filter.requestedByRoll = req.user.rollNumber;
    } else {
      if (roll) filter.requestedByRoll = roll;
      if (gender) filter.requestedByGender = gender;
      if (req.admin?.scopeGender) filter.requestedByGender = req.admin.scopeGender;
    }
    
    const swaps = await RoomSwap.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);
    
    res.json({
      success: true,
      count: swaps.length,
      data: swaps,
    });
  } catch (error) {
    console.error("Error fetching room swaps:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch room swap requests",
      error: error.message,
    });
  }
});

// @route   GET /api/room-swaps/:id
// @desc    Get single room swap request by ID
// @access  Private (Owner Student or Admin)
router.get("/:id", studentOrAdminMiddleware, async (req, res) => {
  try {
    const swap = await RoomSwap.findById(req.params.id);
    
    if (!swap) {
      return res.status(404).json({
        success: false,
        message: "Room swap request not found",
      });
    }
    if (req.admin?.scopeGender && swap.requestedByGender !== req.admin.scopeGender) return res.status(403).json({ success: false, message: "This warden can only manage swaps in their hostel wing." });

    if (req.user && !req.admin && String(swap.requestedByRoll) !== String(req.user.rollNumber)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this room swap request",
      });
    }
    
    res.json({
      success: true,
      data: swap,
    });
  } catch (error) {
    console.error("Error fetching room swap:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch room swap request",
      error: error.message,
    });
  }
});

// @route   POST /api/room-swaps
// @desc    Create a new room swap request
// @access  Private (Authenticated Student)
router.post("/", authMiddleware, async (req, res) => {
  try {
    if (req.body.requestedByRoll && String(req.body.requestedByRoll).trim() !== String(req.user.rollNumber)) {
      return res.status(403).json({
        success: false,
        code: "FORBIDDEN_IDENTITY",
        message: "You can only submit a room swap request for your own UMS Roll Number.",
      });
    }
    const {
      requestedByName,
      requestedByRoll,
      requestedByGender,
      currentHostel,
      currentRoom,
      currentBedNumber,
      targetStudentRoll,
      targetStudentName,
      targetHostel,
      targetRoomType,
      reason,
    } = req.body;
    
    // Validation
    if (!requestedByName || !requestedByRoll || !requestedByGender || !currentHostel || !currentRoom || !reason) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Week 13 Edge Case 1: Block Self-Swap
    if (
      targetStudentRoll &&
      String(requestedByRoll).trim().toUpperCase() === String(targetStudentRoll).trim().toUpperCase()
    ) {
      return res.status(400).json({
        success: false,
        code: "SELF_SWAP_FORBIDDEN",
        message: "Edge Case Blocked: You cannot submit a room swap request with your own Registration Number.",
      });
    }

    // Week 13 Edge Case 2: Block Cross-Gender Hostel Swap
    const upperCurrentHostel = String(currentHostel).trim().toUpperCase();
    const upperTargetHostel = targetHostel ? String(targetHostel).trim().toUpperCase() : "";
    if (
      (requestedByGender === "Male" && (upperCurrentHostel.startsWith("GH") || upperTargetHostel.startsWith("GH"))) ||
      (requestedByGender === "Female" && (upperCurrentHostel.startsWith("BH") || upperTargetHostel.startsWith("BH")))
    ) {
      return res.status(400).json({
        success: false,
        code: "CROSS_GENDER_SWAP_FORBIDDEN",
        message: "Gender Policy Violation: Cross-gender room swaps between Boys Hostels (BH) and Girls Hostels (GH) are strictly prohibited.",
      });
    }

    // Verify target student gender if registered in DB
    if (targetStudentRoll) {
      const Student = require("../models/Student");
      const targetStudent = await Student.findOne({
        rollNumber: String(targetStudentRoll).trim().toUpperCase(),
      });
      if (targetStudent && targetStudent.gender && targetStudent.gender !== requestedByGender) {
        return res.status(400).json({
          success: false,
          code: "CROSS_GENDER_SWAP_FORBIDDEN",
          message: `Gender Policy Violation: Target student (${targetStudent.rollNumber}) belongs to ${targetStudent.gender} wing.`,
        });
      }
    }
    
    // Check for existing pending swap for this student
    const existingSwap = await RoomSwap.findOne({
      requestedByRoll,
      status: "PENDING",
    });
    
    if (existingSwap) {
      return res.status(400).json({
        success: false,
        message: "You already have a pending room swap request. Please wait for it to be processed.",
      });
    }
    
    const newSwap = new RoomSwap({
      requestedByName,
      requestedByRoll,
      requestedByGender,
      currentHostel,
      currentRoom,
      currentBedNumber,
      targetStudentRoll,
      targetStudentName,
      targetHostel,
      targetRoomType,
      reason,
      status: "PENDING",
    });
    
    const savedSwap = await newSwap.save();
    await Notification.create({ recipientRole: "admin", type: "ROOM_SWAP_REQUESTED", title: "New room swap request", message: `${requestedByName} (${requestedByRoll}) requested a room swap.`, metadata: { roomSwapId: String(savedSwap._id), studentRollNumber: requestedByRoll, hostelCode: currentHostel } }).catch(() => {});
    
    res.status(201).json({
      success: true,
      message: "Room swap request submitted successfully",
      data: savedSwap,
    });
  } catch (error) {
    console.error("Error creating room swap:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create room swap request",
      error: error.message,
    });
  }
});

// @route   PUT /api/room-swaps/:id/status
// @desc    Update room swap status & execute bed swap/move when approved
// @access  Admin
router.put("/:id/status", adminMiddleware, async (req, res) => {
  try {
    const { status, adminNotes, matchedWithRoll, matchedWithName } = req.body;
    const Bed = require("../models/Bed");
    const Room = require("../models/Room");
    const Hostel = require("../models/Hostel");
    const Application = require("../models/Application");
    
    const swap = await RoomSwap.findById(req.params.id);
    
    if (!swap) {
      return res.status(404).json({
        success: false,
        message: "Room swap request not found",
      });
    }

    if (req.admin?.scopeGender && swap.requestedByGender !== req.admin.scopeGender) {
      return res.status(403).json({
        success: false,
        message: "This warden can only manage room swaps in their hostel wing.",
      });
    }

    let swapResultNote = "";
    if (status === "APPROVED" || status === "COMPLETED") {
      const reqRoll = String(swap.requestedByRoll || "").trim().toUpperCase();
      const targetRoll = String(matchedWithRoll || swap.targetStudentRoll || "").trim().toUpperCase();
      const reqBed = await Bed.findOne({ isOccupied: true, "occupiedBy.rollNumber": reqRoll });

      if (targetRoll && reqBed) {
        const targetBed = await Bed.findOne({ isOccupied: true, "occupiedBy.rollNumber": targetRoll });
        if (targetBed) {
          const reqOcc = { ...reqBed.occupiedBy };
          const targetOcc = { ...targetBed.occupiedBy };
          const [reqRoom, targetRoom] = await Promise.all([
            Room.findById(reqBed.roomId).lean(),
            Room.findById(targetBed.roomId).lean(),
          ]);
          const [reqHostel, targetHostel] = await Promise.all([
            reqRoom ? Hostel.findById(reqRoom.hostelId).lean() : null,
            targetRoom ? Hostel.findById(targetRoom.hostelId).lean() : null,
          ]);

          reqBed.occupiedBy = targetOcc;
          targetBed.occupiedBy = reqOcc;
          await Promise.all([reqBed.save(), targetBed.save()]);

          if (targetRoom && targetHostel) {
            await Application.updateMany(
              { studentRollNumber: reqRoll, status: "ALLOCATED" },
              {
                $set: {
                  assignedHostelId: targetHostel._id,
                  assignedHostelName: targetHostel.name,
                  assignedRoomId: targetRoom._id,
                  assignedRoomNumber: targetRoom.roomNumber,
                  assignedBedNumber: targetBed.bedNumber,
                  assignedFloor: targetRoom.floor,
                  assignedRoomType: targetRoom.roomType,
                  assignedAcType: targetRoom.acType,
                },
              }
            );
          }
          if (reqRoom && reqHostel) {
            await Application.updateMany(
              { studentRollNumber: targetRoll, status: "ALLOCATED" },
              {
                $set: {
                  assignedHostelId: reqHostel._id,
                  assignedHostelName: reqHostel.name,
                  assignedRoomId: reqRoom._id,
                  assignedRoomNumber: reqRoom.roomNumber,
                  assignedBedNumber: reqBed.bedNumber,
                  assignedFloor: reqRoom.floor,
                  assignedRoomType: reqRoom.roomType,
                  assignedAcType: reqRoom.acType,
                },
              }
            );
          }
          swap.matchedWithRoll = targetRoll;
          swap.matchedWithName = matchedWithName || swap.targetStudentName || targetOcc.name || targetRoll;
          swap.swapCompletedAt = new Date();
          swapResultNote = `Swapped beds with ${targetRoll} (${targetHostel?.code || ""} Room ${targetRoom?.roomNumber || ""}).`;
          await Notification.create({
            recipientRole: "student",
            recipientRoll: targetRoll,
            type: "ROOM_SWAP_UPDATED",
            title: "Room Swap Executed",
            message: `Your room was swapped with ${swap.requestedByName} (${reqRoll}). New assignment: ${reqHostel?.code || ""} Room ${reqRoom?.roomNumber || ""} Bed #${reqBed.bedNumber}.`,
            metadata: { roomSwapId: String(swap._id), status: "COMPLETED" },
          }).catch(() => {});
        }
      } else if (reqBed && swap.targetHostel) {
        const destHostel = await Hostel.findOne({
          genderAllowed: swap.requestedByGender,
          $or: [{ code: swap.targetHostel }, { name: swap.targetHostel }],
        }).lean();
        if (destHostel) {
          const roomQuery = { hostelId: destHostel._id, availableBeds: { $gt: 0 } };
          if (swap.targetRoomType) roomQuery.roomType = swap.targetRoomType;
          const destRoom = await Room.findOne(roomQuery).sort({ floor: 1, roomNumber: 1 });
          const destBed = destRoom ? await Bed.findOne({ roomId: destRoom._id, isOccupied: false }) : null;
          if (destRoom && destBed) {
            const occ = { ...reqBed.occupiedBy };
            const oldRoomId = reqBed.roomId;
            const oldHostelId = reqBed.hostelId;
            reqBed.isOccupied = false;
            reqBed.occupiedBy = undefined;
            destBed.isOccupied = true;
            destBed.occupiedBy = occ;
            await Promise.all([
              reqBed.save(),
              destBed.save(),
              Room.updateOne({ _id: oldRoomId }, { $inc: { availableBeds: 1 } }),
              Room.updateOne({ _id: destRoom._id }, { $inc: { availableBeds: -1 }, $set: { occupancyGender: swap.requestedByGender } }),
              Hostel.updateOne({ _id: oldHostelId }, { $inc: { availableCapacity: 1 } }),
              Hostel.updateOne({ _id: destHostel._id }, { $inc: { availableCapacity: -1 } }),
              Application.updateMany(
                { studentRollNumber: reqRoll, status: "ALLOCATED" },
                {
                  $set: {
                    assignedHostelId: destHostel._id,
                    assignedHostelName: destHostel.name,
                    assignedRoomId: destRoom._id,
                    assignedRoomNumber: destRoom.roomNumber,
                    assignedBedNumber: destBed.bedNumber,
                    assignedFloor: destRoom.floor,
                    assignedRoomType: destRoom.roomType,
                    assignedAcType: destRoom.acType,
                  },
                }
              ),
            ]);
            swap.swapCompletedAt = new Date();
            swapResultNote = `Moved to ${destHostel.code} Room ${destRoom.roomNumber} Bed #${destBed.bedNumber}.`;
          }
        }
      }
    }
    
    swap.status = status || swap.status;
    swap.adminNotes = [adminNotes, swapResultNote].filter(Boolean).join(" · ") || swap.adminNotes;
    swap.processedAt = new Date();
    
    if (status === "COMPLETED" && matchedWithRoll && matchedWithName) {
      swap.matchedWithRoll = matchedWithRoll;
      swap.matchedWithName = matchedWithName;
      swap.swapCompletedAt = new Date();
    }
    
    const updatedSwap = await swap.save();
    await Notification.create({ recipientRole: "student", recipientRoll: updatedSwap.requestedByRoll, type: "ROOM_SWAP_UPDATED", title: `Room swap ${updatedSwap.status.toLowerCase()}`, message: `Your room swap request is now ${updatedSwap.status.toLowerCase()}.${updatedSwap.adminNotes ? ` Note: ${updatedSwap.adminNotes}` : ""}`, metadata: { roomSwapId: String(updatedSwap._id), status: updatedSwap.status } }).catch(() => {});

    res.json({
      success: true,
      message: swapResultNote || `Room swap request ${status.toLowerCase()}`,
      data: updatedSwap,
    });
  } catch (error) {
    console.error("Error updating room swap status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update room swap status",
      error: error.message,
    });
  }
});

// @route   DELETE /api/room-swaps/:id
// @desc    Cancel room swap request (Student action)
// @access  Private (Owner Student or Admin)
router.delete("/:id", studentOrAdminMiddleware, async (req, res) => {
  try {
    const swap = await RoomSwap.findById(req.params.id);
    
    if (!swap) {
      return res.status(404).json({
        success: false,
        message: "Room swap request not found",
      });
    }

    if (req.user && !req.admin && String(swap.requestedByRoll) !== String(req.user.rollNumber)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this room swap request",
      });
    }
    
    if (swap.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only pending swap requests can be cancelled",
      });
    }
    
    swap.status = "CANCELLED";
    await swap.save();
    
    res.json({
      success: true,
      message: "Room swap request cancelled successfully",
      data: swap,
    });
  } catch (error) {
    console.error("Error cancelling room swap:", error);
    res.status(500).json({
      success: false,
      message: "Failed to cancel room swap request",
      error: error.message,
    });
  }
});

module.exports = router;
