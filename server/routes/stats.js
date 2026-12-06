const express = require("express");
const router = express.Router();
const Hostel = require("../models/Hostel");
const Room = require("../models/Room");
const Bed = require("../models/Bed");
const Application = require("../models/Application");
const adminMiddleware = require("../middleware/adminMiddleware");

const ROOM_CATEGORIES = ["Single", "Double", "Triple", "Quad"];
const SEATER_LABEL = { Single: "1-Seater", Double: "2-Seater", Triple: "3-Seater", Quad: "4-Seater" };
const PENDING_STATUSES = ["SUBMITTED", "UNDER_REVIEW"];

const pct = (part, total) => (total > 0 ? Number(((part / total) * 100).toFixed(1)) : 0);
const wingOf = (gender) => (gender === "Female" ? "GH" : "BH");

function buildBedsByRoom(beds) {
  const map = {};
  for (const b of beds) {
    const k = String(b.roomId);
    if (!map[k]) map[k] = [];
    map[k].push(b);
  }
  return map;
}

function buildAppByRoll(apps) {
  const map = {};
  for (const a of apps) {
    map[String(a.studentRollNumber).toUpperCase()] = a;
  }
  return map;
}

// Attach live occupant information (CGPA, category, source) to rooms/beds.
function decorateRooms(rooms, bedsByRoom, appByRoll) {
  return rooms.map((r) => {
    const beds = (bedsByRoom[String(r._id)] || [])
      .sort((a, b) => String(a.bedNumber).localeCompare(String(b.bedNumber), undefined, { numeric: true }))
      .map((b) => {
        const roll = String(b.occupiedBy?.rollNumber || "").toUpperCase();
        const app = roll ? appByRoll[roll] : null;
        return {
          ...b,
          cgpa: app?.cgpa ?? b.occupiedBy?.cgpa ?? null,
          applicationId: app?.applicationId || null,
          allotmentSource: app?.allotmentSource || null,
          studentName: b.occupiedBy?.name || app?.studentName || null,
        };
      });
    return {
      ...r,
      seaterLabel: SEATER_LABEL[r.roomType] || `${r.totalBeds}-Seater`,
      category: `${r.acType} ${r.roomType}`,
      occupiedBeds: beds.filter((b) => b.isOccupied).length,
      vacantBedCount: beds.filter((b) => !b.isOccupied).length,
      beds,
    };
  });
}

// GET /api/stats — public dashboard summary, 100% computed from live records.
router.get("/", async (req, res) => {
  try {
    const [hostels, rooms, beds, apps] = await Promise.all([
      Hostel.find().lean(),
      Room.find().lean(),
      Bed.find().lean(),
      Application.find().lean(),
    ]);

    const totalRooms = rooms.length;
    const totalBeds = beds.length;
    const occupiedBeds = beds.filter((b) => b.isOccupied).length;
    const availableBeds = Math.max(0, totalBeds - occupiedBeds);

    const roomById = {};
    rooms.forEach((r) => { roomById[String(r._id)] = r; });
    const occupiedBedsByRoom = {};
    beds.forEach((b) => {
      if (!b.isOccupied) return;
      const k = String(b.roomId);
      occupiedBedsByRoom[k] = (occupiedBedsByRoom[k] || 0) + 1;
    });

    const hostelWing = {};
    hostels.forEach((h) => { hostelWing[String(h._id)] = h.genderAllowed; });

    const calcPool = (listRooms) => {
      const ids = new Set(listRooms.map((r) => String(r._id)));
      const total = listRooms.reduce((s, r) => s + (r.totalBeds || 0), 0);
      const occupied = beds.filter((b) => b.isOccupied && ids.has(String(b.roomId))).length;
      return {
        totalBeds: total,
        occupiedBeds: occupied,
        availableBeds: Math.max(0, total - occupied),
        occupancyPct: pct(occupied, total),
      };
    };

    const bhRooms = rooms.filter((r) => hostelWing[String(r.hostelId)] === "Male");
    const ghRooms = rooms.filter((r) => hostelWing[String(r.hostelId)] === "Female");

    const pendingApps = apps.filter((a) => PENDING_STATUSES.includes(a.status));
    const allocatedApps = apps.filter((a) => a.status === "ALLOCATED");
    const allottedStudents = new Set(allocatedApps.map((a) => String(a.studentRollNumber).toUpperCase())).size;
    const pendingIndividual = pendingApps.filter((a) => (a.bookingMode || "individual") === "individual").length;
    const pendingGroup = pendingApps.filter((a) => a.bookingMode === "group").length;

    const byCategory = ROOM_CATEGORIES.map((category) => {
      const catRooms = rooms.filter((r) => r.roomType === category);
      const pool = calcPool(catRooms);
      return {
        category,
        seaterLabel: SEATER_LABEL[category],
        ...pool,
        pending: pendingApps.filter((a) => a.preferences?.[0]?.roomType === category).length,
        pendingIndividual: pendingApps.filter((a) => (a.bookingMode || "individual") === "individual" && a.preferences?.[0]?.roomType === category).length,
        pendingGroup: pendingApps.filter((a) => a.bookingMode === "group" && a.preferences?.[0]?.roomType === category).length,
        allotted: allocatedApps.filter((a) => (a.assignedRoomType || a.preferences?.[0]?.roomType) === category).length,
      };
    });

    const codeOf = (h) => String(h.code || "").toUpperCase().replace(/-/g, "");
    const byBlock = hostels.map((h) => {
      const hRooms = rooms.filter((r) => String(r.hostelId) === String(h._id));
      const pool = calcPool(hRooms);
      const blockPending = pendingApps.filter((a) => {
        const pref = a.preferences?.[0] || {};
        if (pref.hostelId && String(pref.hostelId) === String(h._id)) return true;
        return pref.hostelCode && codeOf({ code: pref.hostelCode }) === codeOf(h);
      });
      return {
        hostelId: h._id,
        code: h.code,
        name: h.name,
        wing: wingOf(h.genderAllowed),
        genderAllowed: h.genderAllowed,
        ...pool,
        vacancyPct: pct(pool.availableBeds, pool.totalBeds),
        pending: blockPending.length,
        pendingIndividual: blockPending.filter((a) => (a.bookingMode || "individual") === "individual").length,
        pendingGroup: blockPending.filter((a) => a.bookingMode === "group").length,
        allotted: allocatedApps.filter((a) => String(a.assignedHostelId || "") === String(h._id)).length,
        byCategory: ROOM_CATEGORIES.map((category) => {
          const cRooms = hRooms.filter((r) => r.roomType === category);
          const cPool = calcPool(cRooms);
          return {
            category,
            seaterLabel: SEATER_LABEL[category],
            ...cPool,
            pending: blockPending.filter((a) => a.preferences?.[0]?.roomType === category).length,
          };
        }),
      };
    });

    const bh = calcPool(bhRooms);
    const gh = calcPool(ghRooms);
    const ac = calcPool(rooms.filter((r) => r.acType === "AC"));
    const nonAc = calcPool(rooms.filter((r) => r.acType === "Non-AC"));

    res.json({
      success: true,
      data: {
        totalHostels: hostels.length,
        totalRooms,
        totalBeds,
        occupiedBeds,
        availableBeds,
        occupancyRate: pct(occupiedBeds, totalBeds),
        totalApplications: apps.length,
        pendingReview: pendingApps.length,
        allocatedApps: allocatedApps.length,
        rejectedApps: apps.filter((a) => a.status === "REJECTED").length,
        cancelledApps: apps.filter((a) => a.status === "CANCELLED").length,
        bh,
        gh,
        ac,
        nonAc,
        allocationProgress: {
          overall: pct(occupiedBeds, totalBeds),
          bh: bh.occupancyPct,
          gh: gh.occupancyPct,
        },
        applications: {
          total: apps.length,
          pending: pendingApps.length,
          pendingIndividual,
          pendingGroup,
          allocated: allocatedApps.length,
          allottedStudents,
          rejected: apps.filter((a) => a.status === "REJECTED").length,
          cancelled: apps.filter((a) => a.status === "CANCELLED").length,
        },
        byCategory,
        byBlock,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error("[API:Stats] Error computing stats:", err);
    res.status(500).json({ success: false, message: "Error calculating stats." });
  }
});

// GET /api/stats/allocation-board — Live grouped queue used by the Admin Applications view.
// Groups pending applications by wing + block + seater category + AC so compatible peers and
// vacant compatible rooms are shown side by side for same-room allotment.
router.get("/allocation-board", adminMiddleware, async (req, res) => {
  try {
    const [hostels, rooms, beds, apps] = await Promise.all([
      Hostel.find().lean(),
      Room.find().lean(),
      Bed.find().lean(),
      Application.find({ status: { $ne: "CANCELLED" } }).sort({ cgpa: -1, submittedAt: 1 }).lean(),
    ]);

    const bedsByRoom = buildBedsByRoom(beds);
    const hostelById = {};
    hostels.forEach((h) => { hostelById[String(h._id)] = h; });
    const codeKey = (c) => String(c || "").toUpperCase().replace(/-/g, "");

    const pending = apps.filter((a) => PENDING_STATUSES.includes(a.status));
    const allocated = apps.filter((a) => a.status === "ALLOCATED");
    const groups = {};
    const unassigned = [];

    const resolveHostel = (pref) => {
      if (!pref) return null;
      if (pref.hostelId && hostelById[String(pref.hostelId)]) return hostelById[String(pref.hostelId)];
      if (pref.hostelCode) {
        return hostels.find((h) => codeKey(h.code) === codeKey(pref.hostelCode)) || null;
      }
      return null;
    };

    for (const app of pending) {
      const pref = app.preferences?.[0];
      const hostel = resolveHostel(pref);
      if (!pref || (!hostel && !pref.hostelCode)) {
        unassigned.push(app);
        continue;
      }
      const blockCode = hostel?.code || pref.hostelCode;
      const category = pref.roomType || "Double";
      const acPref = pref.acPreference || "Either";
      const wing = wingOf(app.gender);
      const key = `${wing}|${blockCode}|${category}|${acPref}`;
      if (!groups[key]) {
        groups[key] = {
          key,
          wing,
          gender: app.gender,
          blockCode,
          blockName: hostel?.name || pref.hostelName || blockCode,
          hostelId: hostel?._id || pref.hostelId || null,
          category,
          seaterLabel: SEATER_LABEL[category] || category,
          acPreference: acPref,
          pending: [],
          allotted: [],
          vacantRooms: [],
        };
      }
      groups[key].pending.push({
        _id: app._id,
        applicationId: app.applicationId,
        studentName: app.studentName,
        studentRollNumber: app.studentRollNumber,
        gender: app.gender,
        cgpa: app.cgpa,
        status: app.status,
        bookingMode: app.bookingMode || "individual",
        friendRollNumbers: app.friendRollNumbers || [],
        preferences: app.preferences,
        submittedAt: app.submittedAt,
      });
    }

    for (const app of allocated) {
      const wing = wingOf(app.gender);
      const assignedHostel =
        (app.assignedHostelId && hostelById[String(app.assignedHostelId)]) ||
        hostels.find((h) => String(h.name).toLowerCase() === String(app.assignedHostelName || "").toLowerCase()) ||
        null;
      const blockCode = assignedHostel?.code || app.assignedHostelName || app.preferences?.[0]?.hostelCode || "";
      const category = app.assignedRoomType || app.preferences?.[0]?.roomType || "Double";
      const acPref = app.assignedAcType || app.preferences?.[0]?.acPreference || "Either";
      const key = `${wing}|${blockCode}|${category}|${acPref}`;
      if (groups[key]) {
        groups[key].allotted.push({
          applicationId: app.applicationId,
          studentName: app.studentName,
          studentRollNumber: app.studentRollNumber,
          cgpa: app.cgpa,
          roomNumber: app.assignedRoomNumber,
          bedNumber: app.assignedBedNumber,
          floor: app.assignedFloor,
        });
      }
    }

    for (const g of Object.values(groups)) {
      const hRooms = rooms.filter((r) => {
        if (g.hostelId && String(r.hostelId) === String(g.hostelId)) return true;
        const h = hostelById[String(r.hostelId)];
        return h && codeKey(h.code) === codeKey(g.blockCode);
      });
      const compatible = hRooms.filter((r) => {
        if (r.roomType !== g.category) return false;
        if (g.acPreference !== "Either" && r.acType !== g.acPreference) return false;
        if (r.occupancyGender && r.occupancyGender !== g.gender) return false;
        return (r.availableBeds || 0) > 0;
      });
      g.vacantRooms = compatible
        .map((r) => {
          const roomBeds = bedsByRoom[String(r._id)] || [];
          return {
            _id: r._id,
            roomNumber: r.roomNumber,
            floor: r.floor,
            acType: r.acType,
            roomType: r.roomType,
            seaterLabel: SEATER_LABEL[r.roomType] || r.roomType,
            availableBeds: r.availableBeds || 0,
            vacantBeds: roomBeds.filter((b) => !b.isOccupied).length,
          };
        })
        .sort((a, b) => b.availableBeds - a.availableBeds || a.floor - b.floor);
      g.vacantBedCount = g.vacantRooms.reduce((s, r) => s + (r.vacantBeds || 0), 0);
      g.pendingCount = g.pending.length;
      g.pendingIndividual = g.pending.filter((a) => (a.bookingMode || "individual") === "individual").length;
      g.pendingGroup = g.pending.filter((a) => a.bookingMode === "group").length;
      g.highCgpaCount = g.pending.filter((a) => Number(a.cgpa) >= 8.5).length;
      g.pending.sort((a, b) => (b.cgpa || 0) - (a.cgpa || 0));
      g.canFillRoom = g.vacantBedCount > 0 && g.pending.length > 0;
    }

    const list = Object.values(groups).sort(
      (a, b) =>
        a.wing.localeCompare(b.wing) ||
        a.blockCode.localeCompare(b.blockCode) ||
        a.category.localeCompare(b.category)
    );

    res.json({
      success: true,
      data: list,
      unassigned,
      totals: {
        pending: pending.length,
        pendingIndividual: pending.filter((a) => (a.bookingMode || "individual") === "individual").length,
        pendingGroup: pending.filter((a) => a.bookingMode === "group").length,
        groups: list.length,
      },
    });
  } catch (err) {
    console.error("[API:Stats:Board] Error:", err);
    res.status(500).json({ success: false, message: "Failed to build allocation board." });
  }
});

// GET /api/stats/rooms — All rooms with live beds (admin manual/quick allotment).
router.get("/rooms", adminMiddleware, async (req, res) => {
  try {
    const { wing, hostelId, hostelCode, roomType, acType, floor, onlyVacant } = req.query;
    const [hostels, apps] = await Promise.all([
      Hostel.find().lean(),
      Application.find({ status: "ALLOCATED" }).lean(),
    ]);
    const hostelById = {};
    hostels.forEach((h) => { hostelById[String(h._id)] = h; });
    const appByRoll = buildAppByRoll(apps);

    const query = {};
    if (hostelId) query.hostelId = hostelId;
    if (roomType) query.roomType = roomType;
    if (acType) query.acType = acType;
    if (floor !== undefined && floor !== "" && floor !== "ALL") query.floor = Number(floor);
    if (wing === "BH" || wing === "GH") {
      const ids = hostels.filter((h) => wingOf(h.genderAllowed) === wing).map((h) => h._id);
      query.hostelId = { $in: ids };
    }
    if (hostelCode) {
      const match = hostels.find((h) => String(h.code).toUpperCase().replace(/-/g, "") === String(hostelCode).toUpperCase().replace(/-/g, ""));
      if (match) query.hostelId = match._id;
    }
    if (onlyVacant === "true") query.availableBeds = { $gt: 0 };

    const rooms = await Room.find(query).sort({ hostelId: 1, floor: 1, roomNumber: 1 }).lean();
    const beds = await Bed.find({ roomId: { $in: rooms.map((r) => r._id) } }).lean();
    const decorated = decorateRooms(rooms, buildBedsByRoom(beds), appByRoll).map((r) => {
      const h = hostelById[String(r.hostelId)] || {};
      return {
        ...r,
        hostelCode: h.code || "",
        hostelName: h.name || "",
        genderAllowed: h.genderAllowed || "",
        wing: wingOf(h.genderAllowed),
      };
    });

    res.json({ success: true, count: decorated.length, data: decorated });
  } catch (err) {
    console.error("[API:Stats:Rooms] Error:", err);
    res.status(500).json({ success: false, message: "Failed to load rooms." });
  }
});

// GET /api/stats/heatmap — Floor-wise live occupancy (no synthetic percentages).
router.get("/heatmap", adminMiddleware, async (req, res) => {
  try {
    const [hostels, rooms, beds] = await Promise.all([
      Hostel.find().sort({ code: 1 }).lean(),
      Room.find().lean(),
      Bed.find().lean(),
    ]);
    const bedsByRoom = buildBedsByRoom(beds);

    const heatmap = hostels.map((h) => {
      const hRooms = rooms.filter((r) => String(r.hostelId) === String(h._id));
      const hRoomIds = new Set(hRooms.map((r) => String(r._id)));
      const hBeds = beds.filter((b) => hRoomIds.has(String(b.roomId)));
      const totalBeds = hBeds.length || hRooms.reduce((s, r) => s + (r.totalBeds || 0), 0);
      const occupiedBeds = hBeds.filter((b) => b.isOccupied).length;

      const floors = [1, 2, 3, 4, 5, 6].map((floorNum) => {
        const fRooms = hRooms.filter((r) => Number(r.floor) === floorNum);
        const fRoomIds = new Set(fRooms.map((r) => String(r._id)));
        const fBeds = hBeds.filter((b) => fRoomIds.has(String(b.roomId)));
        const fTotalBeds = fBeds.length || fRooms.reduce((s, r) => s + (r.totalBeds || 0), 0);
        const fOccupied = fBeds.filter((b) => b.isOccupied).length;
        return {
          floor: floorNum,
          configured: fRooms.length > 0,
          rooms: fRooms.length,
          totalBeds: fTotalBeds,
          occupiedBeds: fOccupied,
          vacantBeds: Math.max(0, fTotalBeds - fOccupied),
          occupancyPct: pct(fOccupied, fTotalBeds),
        };
      });

      return {
        hostelId: h._id,
        code: h.code,
        name: h.name,
        genderAllowed: h.genderAllowed,
        wing: wingOf(h.genderAllowed),
        totalCapacity: totalBeds,
        availableCapacity: Math.max(0, totalBeds - occupiedBeds),
        totalRooms: hRooms.length,
        overallOccupancyPct: pct(occupiedBeds, totalBeds),
        floors,
      };
    });

    res.json({ success: true, count: heatmap.length, data: heatmap });
  } catch (err) {
    console.error("[API:Stats:Heatmap] Error:", err);
    res.status(500).json({ success: false, message: "Error generating floor occupancy heatmap." });
  }
});

// GET /api/stats/heatmap/floor-rooms?hostelId=...&floor=...&roomType=... — Live room & bed drilldown
router.get("/heatmap/floor-rooms", adminMiddleware, async (req, res) => {
  try {
    const { hostelId, floor, roomType, acType } = req.query;
    if (!hostelId) {
      return res.status(400).json({ success: false, message: "hostelId is required." });
    }
    const query = { hostelId };
    if (floor !== undefined && floor !== "" && floor !== "ALL") {
      query.floor = Number(floor);
    }
    if (roomType) query.roomType = roomType;
    if (acType) query.acType = acType;

    const [rooms, hostel, apps] = await Promise.all([
      Room.find(query).sort({ floor: 1, roomNumber: 1 }).lean(),
      Hostel.findById(hostelId).lean(),
      Application.find({ status: "ALLOCATED" }).lean(),
    ]);
    const beds = await Bed.find({ roomId: { $in: rooms.map((r) => r._id) } }).lean();
    const decorated = decorateRooms(rooms, buildBedsByRoom(beds), buildAppByRoll(apps));

    res.json({
      success: true,
      count: decorated.length,
      hostel: hostel
        ? { _id: hostel._id, code: hostel.code, name: hostel.name, genderAllowed: hostel.genderAllowed, wing: wingOf(hostel.genderAllowed) }
        : null,
      data: decorated,
    });
  } catch (err) {
    console.error("[API:Stats:FloorRooms] Error:", err);
    res.status(500).json({ success: false, message: "Failed to load floor rooms and beds." });
  }
});

// GET /api/stats/export-csv — Exportable CSV Report for Chief Warden
router.get("/export-csv", adminMiddleware, async (req, res) => {
  try {
    const applications = await Application.find().sort({ submittedAt: -1 }).lean();
    const headers = [
      "Application ID",
      "Roll Number",
      "Student Name",
      "Gender",
      "Department",
      "Year",
      "CGPA",
      "Booking Mode",
      "Preferred Hostel",
      "Room Type",
      "AC Preference",
      "Status",
      "Assigned Hostel",
      "Assigned Room",
      "Assigned Floor",
      "Assigned Bed",
      "Allotment Source",
      "Submitted At",
    ];

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '""';
      return `"${String(val).replace(/"/g, '""')}"`;
    };

    const rows = applications.map((app) => {
      const pref = (app.preferences && app.preferences[0]) || {};
      return [
        app.applicationId,
        app.studentRollNumber,
        app.studentName,
        app.gender || "",
        app.department || "",
        app.year || "",
        app.cgpa || "",
        app.bookingMode || "individual",
        pref.hostelCode || pref.hostelName || "",
        pref.roomType || "",
        pref.acPreference || "",
        app.status,
        app.assignedHostelName || pref.hostelCode || "",
        app.assignedRoomNumber || "",
        app.assignedFloor || "",
        app.assignedBedNumber || "",
        app.allotmentSource || "",
        app.submittedAt ? new Date(app.submittedAt).toISOString() : "",
      ]
        .map(escapeCsv)
        .join(",");
    });

    const csvContent = [headers.map(escapeCsv).join(","), ...rows].join("\n");

    if (req.query.format === "json") {
      return res.json({
        success: true,
        filename: `LPU_Hostel_Allocations_${new Date().toISOString().slice(0, 10)}.csv`,
        rowCount: applications.length,
        csv: csvContent,
      });
    }

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="LPU_Hostel_Allocations_${new Date().toISOString().slice(0, 10)}.csv"`
    );
    res.send(csvContent);
  } catch (err) {
    console.error("[API:Stats:CSV] Error:", err);
    res.status(500).json({ success: false, message: "Error exporting CSV report." });
  }
});

module.exports = router;
