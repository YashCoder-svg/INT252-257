const express = require("express");
const router = express.Router();
const Complaint = require("../models/Complaint");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const studentOrAdminMiddleware = require("../middleware/studentOrAdminMiddleware");

// GET /api/complaints — List complaints + SLA & hotspot analytics
router.get("/", studentOrAdminMiddleware, async (req, res) => {
  try {
    const filter = {};
    if (req.user && !req.admin) {
      filter.studentRollNumber = req.user.rollNumber;
    } else if (req.admin?.scopeGender) {
      filter.gender = req.admin.scopeGender;
    }
    if (req.query.status && req.query.status !== "ALL") filter.status = req.query.status;
    if (req.query.category && req.query.category !== "ALL") filter.category = req.query.category;
    if (req.query.hostelCode && req.query.hostelCode !== "ALL") filter.hostelCode = req.query.hostelCode;

    const list = await Complaint.find(filter).sort({ createdAt: -1 }).lean();
    const now = Date.now();
    const enriched = list.map((c) => {
      const overdue = c.status !== "RESOLVED" && c.deadline && new Date(c.deadline).getTime() < now;
      return { ...c, slaViolated: Boolean(c.slaViolated || overdue) };
    });

    // Analytics: average resolution time & recurring facility hotspots
    const resolved = enriched.filter((c) => c.status === "RESOLVED" && typeof c.resolutionMinutes === "number");
    const avgResolutionHours = resolved.length > 0
      ? Number((resolved.reduce((s, c) => s + c.resolutionMinutes, 0) / resolved.length / 60).toFixed(1))
      : 0;

    const hotspotMap = {};
    for (const c of enriched) {
      const key = `${c.hostelCode}::${c.category}`;
      if (!hotspotMap[key]) hotspotMap[key] = { hostelCode: c.hostelCode, category: c.category, count: 0, openCount: 0 };
      hotspotMap[key].count += 1;
      if (c.status !== "RESOLVED") hotspotMap[key].openCount += 1;
    }
    const hotspots = Object.values(hotspotMap)
      .filter((h) => h.count >= 2)
      .sort((a, b) => b.count - a.count);

    res.json({
      success: true,
      count: enriched.length,
      data: enriched,
      analytics: {
        total: enriched.length,
        open: enriched.filter((c) => c.status === "OPEN").length,
        inProgress: enriched.filter((c) => c.status === "IN_PROGRESS").length,
        escalated: enriched.filter((c) => c.status === "ESCALATED").length,
        resolved: resolved.length,
        slaViolations: enriched.filter((c) => c.slaViolated).length,
        avgResolutionHours,
        hotspots,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch complaints." });
  }
});

// POST /api/complaints — Student submits a maintenance complaint
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { hostelCode, hostelName, roomNumber, category, title, description, priority } = req.body;
    if (!title || !description) {
      return res.status(400).json({ success: false, message: "Title and description are required." });
    }
    const prio = ["Low", "Medium", "High", "Critical"].includes(priority) ? priority : "Medium";
    const slaHours = prio === "Critical" ? 6 : prio === "High" ? 24 : prio === "Medium" ? 48 : 72;

    const doc = await Complaint.create({
      ticketId: `CMP-${Date.now().toString().slice(-6)}`,
      studentRollNumber: req.user.rollNumber,
      studentName: req.user.name || req.user.rollNumber,
      gender: req.user.gender || "Male",
      hostelCode: hostelCode || (req.user.gender === "Female" ? "GH-1" : "BH-1"),
      hostelName: hostelName || "",
      roomNumber: roomNumber || "",
      category: category || "Other",
      title: String(title).trim(),
      description: String(description).trim(),
      priority: prio,
      deadline: new Date(Date.now() + slaHours * 3600 * 1000),
      history: [{ action: "CREATED", actor: req.user.rollNumber, note: `Submitted with ${prio} priority`, timestamp: new Date() }],
    });

    await Notification.create({
      recipientRole: "admin",
      type: "COMPLAINT_CREATED",
      title: `New ${prio} Complaint (${doc.hostelCode})`,
      message: `${doc.studentName} (${doc.studentRollNumber}): ${doc.category} — ${doc.title}`,
    }).catch(() => {});

    res.status(201).json({ success: true, message: "Complaint ticket submitted.", data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to submit complaint." });
  }
});

// PATCH /api/complaints/:id — Admin assigns staff, sets priority/deadline, escalates, or resolves
router.patch("/:id", adminMiddleware, async (req, res) => {
  try {
    const doc = await Complaint.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: "Complaint not found." });
    if (req.admin?.scopeGender && doc.gender !== req.admin.scopeGender) {
      return res.status(403).json({ success: false, message: "Scoped to your wing only." });
    }

    const { status, assignedStaff, priority, deadline, resolutionNote } = req.body;
    const notes = [];
    if (assignedStaff !== undefined) {
      doc.assignedStaff = String(assignedStaff).trim();
      notes.push(`Assigned to ${doc.assignedStaff}`);
    }
    if (priority && ["Low", "Medium", "High", "Critical"].includes(priority)) {
      doc.priority = priority;
      notes.push(`Priority set to ${priority}`);
    }
    if (deadline) {
      doc.deadline = new Date(deadline);
      notes.push(`Deadline updated`);
    }
    if (status && ["OPEN", "IN_PROGRESS", "ESCALATED", "RESOLVED"].includes(status)) {
      doc.status = status;
      notes.push(`Status changed to ${status}`);
      if (status === "ESCALATED") doc.escalatedAt = new Date();
      if (status === "RESOLVED") {
        doc.resolvedAt = new Date();
        doc.resolutionMinutes = Math.max(1, Math.round((doc.resolvedAt.getTime() - new Date(doc.createdAt).getTime()) / 60000));
        if (doc.deadline && doc.resolvedAt > doc.deadline) doc.slaViolated = true;
      }
    }
    if (resolutionNote !== undefined) doc.resolutionNote = String(resolutionNote).trim();

    doc.history.push({
      action: status || "UPDATED",
      actor: req.admin?.email || "Warden",
      note: notes.join("; ") || "Updated complaint",
      timestamp: new Date(),
    });
    await doc.save();

    await Notification.create({
      recipientRole: "student",
      recipientRoll: doc.studentRollNumber,
      type: "COMPLAINT_UPDATED",
      title: `Complaint ${doc.ticketId}: ${doc.status}`,
      message: `${doc.title} — ${notes.join(", ") || doc.status}`,
    }).catch(() => {});

    res.json({ success: true, message: "Complaint updated.", data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update complaint." });
  }
});

// GET /api/complaints/export — Export monthly complaint report CSV
router.get("/export", adminMiddleware, async (req, res) => {
  try {
    const filter = {};
    if (req.admin?.scopeGender) filter.gender = req.admin.scopeGender;
    const list = await Complaint.find(filter).sort({ createdAt: -1 }).lean();

    const header = ["TicketID", "Hostel", "Room", "RollNo", "Student", "Category", "Priority", "Status", "AssignedStaff", "SLAViolated", "CreatedAt", "ResolvedAt"];
    const rows = list.map((c) => [
      c.ticketId, c.hostelCode, c.roomNumber, c.studentRollNumber, c.studentName,
      c.category, c.priority, c.status, c.assignedStaff || "Unassigned",
      c.slaViolated ? "Yes" : "No",
      new Date(c.createdAt).toISOString(),
      c.resolvedAt ? new Date(c.resolvedAt).toISOString() : "",
    ].map((v) => `"${String(v || "").replace(/"/g, '""')}"`).join(","));

    const csv = [header.join(","), ...rows].join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=complaints_monthly_report.csv");
    res.send(csv);
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to export complaints." });
  }
});

module.exports = router;
