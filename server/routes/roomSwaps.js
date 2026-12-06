const express = require("express");
const router = express.Router();
const RoomSwap = require("../models/RoomSwap");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const studentOrAdminMiddleware = require("../middleware/studentOrAdminMiddleware");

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

router.get("/:id", studentOrAdminMiddleware, async (req, res) => {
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
    
    if (!requestedByName || !requestedByRoll || !requestedByGender || !currentHostel || !currentRoom || !reason) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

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

router.put("/:id/status", adminMiddleware, async (req, res) => {
  try {
    const { status, adminNotes, matchedWithRoll, matchedWithName } = req.body;
    
    const swap = await RoomSwap.findById(req.params.id);
    
    if (!swap) {
      return res.status(404).json({
        success: false,
        message: "Room swap request not found",
      });
    }
    
    swap.status = status || swap.status;
    swap.adminNotes = adminNotes || swap.adminNotes;
    swap.processedAt = new Date();
    
    if (status === "COMPLETED" && matchedWithRoll && matchedWithName) {
      swap.matchedWithRoll = matchedWithRoll;
      swap.matchedWithName = matchedWithName;
      swap.swapCompletedAt = new Date();
    }
    
    const updatedSwap = await swap.save();

    res.json({
      success: true,
      message: `Room swap request ${status.toLowerCase()}`,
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
