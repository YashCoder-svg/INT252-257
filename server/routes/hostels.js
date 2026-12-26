const express = require("express");
const router = express.Router();
const Hostel = require("../models/Hostel");
const Room = require("../models/Room");
const Bed = require("../models/Bed");
const adminMiddleware = require("../middleware/adminMiddleware");

router.get("/", async (req, res) => {
  try {
    const { gender, search } = req.query;
    const query = {};
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      try {
        const jwt = require("jsonwebtoken");
        const decoded = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET || "lpu_hostel_jwt_secret_2026");
        if (decoded.email === "warden_bh") query.genderAllowed = "Male";
        if (decoded.email === "warden_gh") query.genderAllowed = "Female";
      } catch (_) {}
    }
    if (gender && gender !== "All") query.genderAllowed = gender;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } },
        { campusLocation: { $regex: search, $options: "i" } },
      ];
    }

    const hostels = await Hostel.find(query).sort({ name: 1 }).lean();
    const hostelIds = hostels.map((h) => h._id);
    const roomStats = hostelIds.length
      ? await Room.aggregate([
          { $match: { hostelId: { $in: hostelIds } } },
          {
            $group: {
              _id: "$hostelId",
              totalRooms: { $sum: 1 },
              totalBeds: { $sum: { $ifNull: ["$totalBeds", 0] } },
              availableBeds: { $sum: { $ifNull: ["$availableBeds", 0] } },
              acRooms: { $sum: { $cond: [{ $eq: ["$acType", "AC"] }, 1, 0] } },
              nonAcRooms: { $sum: { $cond: [{ $ne: ["$acType", "AC"] }, 1, 0] } },
            },
          },
        ])
      : [];
    const statsByHostel = new Map(roomStats.map((s) => [String(s._id), s]));

    const enriched = hostels.map((hostel) => {
      const s = statsByHostel.get(String(hostel._id));
      const totalRooms = s?.totalRooms || 0;
      const totalBeds = s?.totalBeds || 0;
      const availableBeds = s?.availableBeds || 0;
      const occupiedBeds = totalBeds - availableBeds;
      const acRooms = s?.acRooms || 0;
      const nonAcRooms = s?.nonAcRooms || 0;
      return {
        ...hostel,
        totalRooms,
        totalBeds,
        availableBeds,
        occupiedBeds,
        acBreakdown: {
          AC: acRooms,
          NonAC: nonAcRooms,
        },
      };
    });

    res.json({ success: true, count: enriched.length, data: enriched });
  } catch (err) {
    console.error("[API:Hostels] Error fetching hostels:", err);
    res.status(500).json({ success: false, message: "Internal server error fetching hostels." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id).lean();
    if (!hostel) return res.status(404).json({ success: false, message: "Hostel not found." });
    res.json({ success: true, data: hostel });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching hostel details." });
  }
});

router.get("/:id/rooms", adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { roomType, acType } = req.query;
    const query = { hostelId: id };
    if (roomType && roomType !== "All") query.roomType = roomType;
    if (acType && acType !== "All") query.acType = acType;

    const [rooms, allBeds] = await Promise.all([
      Room.find(query).lean(),
      Bed.find({ hostelId: id }).sort({ bedNumber: 1 }).lean(),
    ]);
    rooms.sort((a, b) => {
      const fd = (Number(a.floor) || 0) - (Number(b.floor) || 0);
      if (fd !== 0) return fd;
      return String(a.roomNumber).localeCompare(String(b.roomNumber), undefined, { numeric: true });
    });
    const bedsByRoom = new Map();
    for (const bed of allBeds) {
      const k = String(bed.roomId);
      if (!bedsByRoom.has(k)) bedsByRoom.set(k, []);
      bedsByRoom.get(k).push(bed);
    }
    const roomsWithBeds = rooms.map((room) => ({
      ...room,
      beds: bedsByRoom.get(String(room._id)) || [],
    }));

    res.json({ success: true, count: roomsWithBeds.length, data: roomsWithBeds });
  } catch (err) {
    console.error("[API:Rooms] Error fetching rooms for hostel:", err);
    res.status(500).json({ success: false, message: "Error fetching rooms." });
  }
});

router.post("/", adminMiddleware, async (req, res) => {
  try {
    const {
      name, code, genderAllowed, campusLocation,
      totalCapacity, availableCapacity, amenities, description,
    } = req.body;

    if (!name || !code || !genderAllowed || !campusLocation) {
      return res.status(400).json({ success: false, message: "Name, code, gender and location are required." });
    }

    const existing = await Hostel.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: `Hostel code ${code} already exists.` });
    }

    const hostel = await Hostel.create({
      name,
      code: code.toUpperCase(),
      genderAllowed,
      campusLocation,
      totalCapacity: Number(totalCapacity) || 0,
      availableCapacity: Number(availableCapacity) || 0,
      amenities: amenities || [],
      description: description || "",
    });

    console.log(`[API:Hostels] Created hostel ${hostel.code}`);
    res.status(201).json({ success: true, message: "Hostel created successfully.", data: hostel });
  } catch (err) {
    console.error("[API:Hostels] Create error:", err);
    res.status(500).json({ success: false, message: "Error creating hostel." });
  }
});

router.post("/:id/rooms", adminMiddleware, async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id);
    if (!hostel) return res.status(404).json({ success: false, message: "Hostel not found." });

    const { roomNumber, floor, roomType, acType, totalBeds, rentPerSemester, isPwDAccessible } = req.body;
    const cleanRoomNumber = String(roomNumber || "").trim();
    const targetFloor = Number(floor) || 1;
    if (!cleanRoomNumber || !roomType || !acType || !totalBeds) {
      return res.status(400).json({ success: false, message: "Room number, type, AC type and beds are required." });
    }

    const dupInHostel = await Room.findOne({ hostelId: hostel._id, roomNumber: cleanRoomNumber });
    if (dupInHostel) {
      return res.status(409).json({
        success: false,
        message: `Room ${cleanRoomNumber} already exists in ${hostel.code}. Please enter a different room number.`,
      });
    }

    const Block = require("../models/Block");
    let block =
      (await Block.findOne({ hostelId: hostel._id, code: `${hostel.code}-F${targetFloor}` })) ||
      (await Block.findOne({ hostelId: hostel._id }));
    if (!block) {
      block = await Block.create({
        name: `Floor ${targetFloor}`,
        code: `${hostel.code}-F${targetFloor}`,
        hostelId: hostel._id,
        floorsCount: targetFloor,
      });
    }

    const room = await Room.create({
      roomNumber: cleanRoomNumber,
      floor: targetFloor,
      blockId: block._id,
      hostelId: hostel._id,
      roomType,
      acType,
      totalBeds: Number(totalBeds),
      availableBeds: Number(totalBeds),
      rentPerSemester: Number(rentPerSemester) || 15000,
      isPwDAccessible: isPwDAccessible || false,
    });

    const beds = [];
    for (let i = 1; i <= Number(totalBeds); i++) {
      beds.push({ bedNumber: String(i), roomId: room._id, hostelId: hostel._id, isOccupied: false });
    }
    await Bed.insertMany(beds);

    await Hostel.findByIdAndUpdate(hostel._id, {
      $inc: {
        totalCapacity: Number(totalBeds),
        availableCapacity: Number(totalBeds),
      },
    });

    console.log(`[API:Hostels] Added room ${roomNumber} to hostel ${hostel.code}`);
    res.status(201).json({ success: true, message: "Room added successfully.", data: room });
  } catch (err) {
    console.error("[API:Hostels] Add room error:", err);
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: `Room ${req.body.roomNumber} already exists in this hostel block.`,
      });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
    res.status(500).json({ success: false, message: "Error adding room." });
  }
});

router.patch("/:id", adminMiddleware, async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id);
    if (!hostel) return res.status(404).json({ success: false, message: "Hostel not found." });
    if (req.admin?.scopeGender && hostel.genderAllowed !== req.admin.scopeGender) {
      return res.status(403).json({ success: false, message: "This warden can only edit hostels in their wing." });
    }
    const { name, campusLocation, amenities, description, genderAllowed } = req.body;
    if (typeof name === "string" && name.trim()) hostel.name = name.trim();
    if (typeof campusLocation === "string" && campusLocation.trim()) hostel.campusLocation = campusLocation.trim();
    if (Array.isArray(amenities)) hostel.amenities = amenities;
    if (typeof description === "string") hostel.description = description.trim();
    if (genderAllowed && ["Male", "Female", "Co-ed"].includes(genderAllowed) && !req.admin?.scopeGender) {
      hostel.genderAllowed = genderAllowed;
    }
    await hostel.save();
    res.json({ success: true, message: `Hostel ${hostel.code} updated.`, data: hostel });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error updating hostel." });
  }
});

router.delete("/:id", adminMiddleware, async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id);
    if (!hostel) return res.status(404).json({ success: false, message: "Hostel not found." });

    const occupiedBeds = await Bed.countDocuments({ hostelId: hostel._id, isOccupied: true });
    if (occupiedBeds > 0) {
      return res.status(409).json({ success: false, message: "Cannot delete a hostel with occupied beds. Reassign students first." });
    }
    const rooms = await Room.find({ hostelId: hostel._id });

    await Bed.deleteMany({ hostelId: hostel._id });
    await Room.deleteMany({ hostelId: hostel._id });
    await Hostel.findByIdAndDelete(hostel._id);

    console.log(`[API:Hostels] Deleted hostel ${hostel.code} with ${rooms.length} rooms`);
    res.json({ success: true, message: `Hostel ${hostel.code} and all its rooms deleted.` });
  } catch (err) {
    console.error("[API:Hostels] Delete error:", err);
    res.status(500).json({ success: false, message: "Error deleting hostel." });
  }
});

module.exports = router;
