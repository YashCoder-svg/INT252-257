const express = require("express");
const router = express.Router();
const HostelOperation = require("../models/HostelOperation");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const studentOrAdminMiddleware = require("../middleware/studentOrAdminMiddleware");

// GET /api/operations/directory — Hostel rules, notices & emergency contacts
router.get("/directory", async (req, res) => {
  try {
    const notices = await HostelOperation.find({ type: "ANNOUNCEMENT", status: "ACTIVE" })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json({
      success: true,
      data: {
        notices,
        rules: [
          "Biometric / QR check-in is mandatory upon arrival and before 10:00 PM daily curfew.",
          "Gate pass or outstation leave must be approved online by the Block Warden prior to departure.",
          "Unauthorized guests inside residential rooms are strictly prohibited; register all visitors at the reception desk.",
          "Electrical appliances above 1000W (heaters, induction stoves) are prohibited in rooms.",
          "Maintain silence in study corridors after 11:00 PM and report maintenance issues via the Complaint Center.",
        ],
        emergencyContacts: [
          { role: "Campus Security Control Room (24x7)", phone: "+91-1824-517000", location: "Main Gate Security Hub" },
          { role: "Boys Hostel Warden Office (BH-1 to BH-9)", phone: "+91-1824-517101", location: "BH-1 Ground Floor" },
          { role: "Girls Hostel Warden Office (GH-1 to GH-3)", phone: "+91-1824-517201", location: "GH-1 Reception" },
          { role: "University Medical Hospital & Ambulance", phone: "+91-1824-517333", location: "Uni-Hospital Block 10" },
          { role: "24x7 Maintenance & Electrical Helpdesk", phone: "+91-1824-517444", location: "Central Facility Desk" },
        ],
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to load directory." });
  }
});

// GET /api/operations — List operations (student sees own + active announcements; admin sees wing-scoped)
router.get("/", studentOrAdminMiddleware, async (req, res) => {
  try {
    const filter = {};
    if (req.query.type && req.query.type !== "ALL") filter.type = req.query.type;
    if (req.query.status && req.query.status !== "ALL") filter.status = req.query.status;

    if (req.user && !req.admin) {
      filter.$or = [
        { studentRollNumber: req.user.rollNumber },
        { type: { $in: ["ANNOUNCEMENT", "LOST_FOUND"] } },
      ];
    } else if (req.admin?.scopeGender) {
      filter.gender = { $in: [req.admin.scopeGender, "ALL"] };
    }

    const items = await HostelOperation.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch operations." });
  }
});

// POST /api/operations/student — Student submits gate pass, leave, late-entry, transfer, checkout, or lost-and-found
router.post("/student", authMiddleware, async (req, res) => {
  try {
    const allowed = ["GATE_PASS", "LEAVE", "LATE_ENTRY", "TRANSFER", "CHECKOUT", "LOST_FOUND"];
    const { type, title, details, hostelCode, roomNumber, meta } = req.body;
    if (!allowed.includes(type)) {
      return res.status(400).json({ success: false, message: "Invalid student operation type." });
    }
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "Title / reason is required." });
    }

    const op = await HostelOperation.create({
      operationId: `OP-${type.slice(0, 3)}-${Date.now().toString().slice(-6)}`,
      type,
      studentRollNumber: req.user.rollNumber,
      studentName: req.user.name || req.body.studentName || req.user.rollNumber,
      gender: req.user.gender || "Male",
      hostelCode: hostelCode || "",
      roomNumber: roomNumber || "",
      title: String(title).trim(),
      details: String(details || "").trim(),
      status: type === "LOST_FOUND" ? "OPEN" : "PENDING",
      meta: meta || {},
      createdBy: req.user.rollNumber,
    });

    await Notification.create({
      recipientRole: "admin",
      type: `OP_${type}`,
      title: `New ${type.replace(/_/g, " ")} Request`,
      message: `${op.studentName} (${op.studentRollNumber}) submitted: ${op.title}`,
    }).catch(() => {});

    res.status(201).json({ success: true, message: `${type.replace(/_/g, " ")} submitted.`, data: op });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to create request." });
  }
});

// POST /api/operations/admin — Admin logs visitor, incident, staff duty, announcement, or inspection checklist
router.post("/admin", adminMiddleware, async (req, res) => {
  try {
    const allowed = ["VISITOR", "INCIDENT", "STAFF_DUTY", "ANNOUNCEMENT", "INSPECTION", "LOST_FOUND"];
    const { type, title, details, hostelCode, roomNumber, meta, status } = req.body;
    if (!allowed.includes(type)) {
      return res.status(400).json({ success: false, message: "Invalid admin operation type." });
    }
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "Title is required." });
    }

    const gender = req.admin?.scopeGender || req.body.gender || "ALL";
    const op = await HostelOperation.create({
      operationId: `OP-${type.slice(0, 3)}-${Date.now().toString().slice(-6)}`,
      type,
      gender,
      hostelCode: hostelCode || "",
      roomNumber: roomNumber || "",
      title: String(title).trim(),
      details: String(details || "").trim(),
      status: status || (type === "ANNOUNCEMENT" ? "ACTIVE" : type === "INSPECTION" ? "COMPLETED" : "OPEN"),
      meta: meta || {},
      createdBy: req.admin?.email || "Warden",
    });

    if (type === "ANNOUNCEMENT") {
      await Notification.create({
        recipientRole: "student",
        type: "EMERGENCY_ANNOUNCEMENT",
        title: `Hostel Notice: ${op.title}`,
        message: op.details || op.title,
      }).catch(() => {});
    }

    res.status(201).json({ success: true, message: `${type.replace(/_/g, " ")} recorded.`, data: op });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to create operation." });
  }
});

// PATCH /api/operations/:id/status — Admin approves/rejects/resolves an operation
router.patch("/:id/status", adminMiddleware, async (req, res) => {
  try {
    const op = await HostelOperation.findById(req.params.id);
    if (!op) return res.status(404).json({ success: false, message: "Operation not found." });
    if (req.admin?.scopeGender && op.gender !== "ALL" && op.gender !== req.admin.scopeGender) {
      return res.status(403).json({ success: false, message: "Scoped to your wing only." });
    }

    const allowed = ["PENDING", "APPROVED", "REJECTED", "COMPLETED", "OPEN", "RESOLVED", "ACTIVE"];
    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ success: false, message: "Invalid status." });
    }

    op.status = req.body.status;
    op.reviewedBy = req.admin?.email || "Warden";
    op.reviewedAt = new Date();
    if (req.body.details) op.details = req.body.details;
    await op.save();

    if (op.studentRollNumber) {
      await Notification.create({
        recipientRole: "student",
        recipientRoll: op.studentRollNumber,
        type: "OPERATION_UPDATE",
        title: `${op.type.replace(/_/g, " ")} ${op.status}`,
        message: `Your request "${op.title}" was marked ${op.status} by ${op.reviewedBy}.`,
      }).catch(() => {});
    }

    res.json({ success: true, message: `Updated to ${op.status}.`, data: op });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update operation." });
  }
});

module.exports = router;
