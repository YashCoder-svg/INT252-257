const express = require("express");
const router = express.Router();

const Room = require("../models/Room");
const Bed = require("../models/Bed");
const Hostel = require("../models/Hostel");
const adminMiddleware = require("../middleware/adminMiddleware");
// GET /api/rooms
router.get("/", async (req, res) => {
  try {
    const rooms = await Room.find()
      .populate("hostelId", "name code genderAllowed")
      .sort({ roomNumber: 1 });

    const data = await Promise.all(
      rooms.map(async (room) => {
        const occupiedBeds = await Bed.countDocuments({
          roomId: room._id,
          isOccupied: true,
        });

        return {
          ...room.toObject(),
          occupiedBeds,
          hostel: room.hostelId,
        };
      })
    );

    res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (err) {
    console.error("[API:Rooms] Fetch error:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching rooms.",
    });
  }
});

// PATCH /api/rooms/:id — Update maintenance, blocking, pricing, capacity, or assets
router.patch("/:id", adminMiddleware, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: "Room not found." });

    const { isUnderMaintenance, isBlocked, blockReason, rentPerSemester, assets, acType, isPwDAccessible } = req.body;
    if (req.admin?.scopeGender) {
      const h = await Hostel.findById(room.hostelId).lean();
      if (h && h.genderAllowed !== req.admin.scopeGender) {
        return res.status(403).json({ success: false, message: "This warden can only manage rooms in their hostel wing." });
      }
    }
    if (typeof isUnderMaintenance === "boolean") room.isUnderMaintenance = isUnderMaintenance;
    if (typeof isBlocked === "boolean") room.isBlocked = isBlocked;
    if (typeof blockReason === "string") room.blockReason = blockReason.trim();
    if (rentPerSemester !== undefined && Number(rentPerSemester) >= 0) room.rentPerSemester = Number(rentPerSemester);
    if (Array.isArray(assets)) room.assets = assets;
    if (acType && ["AC", "Non-AC"].includes(acType)) room.acType = acType;
    if (typeof isPwDAccessible === "boolean") room.isPwDAccessible = isPwDAccessible;

    await room.save();
    res.json({ success: true, message: `Room ${room.roomNumber} updated.`, data: room });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error updating room." });
  }
});

// POST /api/rooms/bulk-generate — Auto-generate room numbers & beds for a floor
router.post("/bulk-generate", adminMiddleware, async (req, res) => {
  try {
    const { hostelId, floor, startNumber, count, roomType, acType, rentPerSemester } = req.body;
    const hostel = await Hostel.findById(hostelId);
    if (!hostel) return res.status(404).json({ success: false, message: "Hostel not found." });
    if (req.admin?.scopeGender && hostel.genderAllowed !== req.admin.scopeGender) {
      return res.status(403).json({ success: false, message: "This warden can only manage rooms in their hostel wing." });
    }

    const Block = require("../models/Block");
    let block = await Block.findOne({ hostelId: hostel._id });
    if (!block) {
      block = await Block.create({ name: `${hostel.code} Main Wing`, code: `${hostel.code}-W1`, hostelId: hostel._id, floorsCount: 6 });
    }

    const rType = ["Single", "Double", "Triple", "Quad"].includes(roomType) ? roomType : "Double";
    const bedsPerRoom = { Single: 1, Double: 2, Triple: 3, Quad: 4 }[rType];
    const start = Number(startNumber) || (Number(floor) || 1) * 100 + 1;
    const numCount = Math.min(30, Math.max(1, Number(count) || 5));
    const created = [];

    for (let i = 0; i < numCount; i++) {
      const roomNumber = String(start + i);
      const exists = await Room.findOne({ blockId: block._id, roomNumber });
      if (exists) continue;
      const room = await Room.create({
        roomNumber,
        floor: Number(floor) || 1,
        blockId: block._id,
        hostelId: hostel._id,
        roomType: rType,
        acType: acType === "Non-AC" ? "Non-AC" : "AC",
        totalBeds: bedsPerRoom,
        availableBeds: bedsPerRoom,
        rentPerSemester: Number(rentPerSemester) || (acType === "Non-AC" ? 75000 : 95000),
      });
      const bedLetters = ["A", "B", "C", "D"];
      for (let b = 0; b < bedsPerRoom; b++) {
        await Bed.create({ roomId: room._id, hostelId: hostel._id, bedNumber: bedLetters[b] || String(b + 1), isOccupied: false });
      }
      created.push(room);
    }

    if (created.length > 0) {
      await Hostel.findByIdAndUpdate(hostel._id, {
        $inc: { totalCapacity: created.length * bedsPerRoom, availableCapacity: created.length * bedsPerRoom },
      });
    }

    res.status(201).json({ success: true, message: `Generated ${created.length} room(s) on Floor ${floor || 1}.`, data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error generating rooms." });
  }
});

// DELETE /api/rooms/:id
router.delete("/:id", adminMiddleware, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found.",
      });
    }

    const occupiedBeds = await Bed.countDocuments({
      roomId: room._id,
      isOccupied: true,
    });

    if (occupiedBeds > 0) {
      return res.status(409).json({
        success: false,
        message:
          "Cannot delete a room with occupied beds. Reassign students first.",
      });
    }

    await Bed.deleteMany({ roomId: room._id });

    await Hostel.findByIdAndUpdate(room.hostelId, {
      $inc: {
        totalCapacity: -room.totalBeds,
        availableCapacity: -room.availableBeds,
      },
    });

    await Room.findByIdAndDelete(req.params.id);

    console.log(`[API:Rooms] Deleted room ${room.roomNumber}`);

    res.json({
      success: true,
      message: `Room ${room.roomNumber} deleted successfully.`,
    });
  } catch (err) {
    console.error("[API:Rooms] Delete error:", err);
    res.status(500).json({
      success: false,
      message: "Error deleting room.",
    });
  }
});

module.exports = router;
