const mongoose = require("mongoose");

const ComplaintSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true, trim: true },
    studentRollNumber: { type: String, required: true, trim: true, uppercase: true },
    studentName: { type: String, required: true, trim: true },
    gender: { type: String, enum: ["Male", "Female", "Other"], default: "Male" },
    hostelCode: { type: String, required: true, trim: true },
    hostelName: { type: String, trim: true, default: "" },
    roomNumber: { type: String, trim: true, default: "" },
    category: {
      type: String,
      enum: ["WiFi / Network", "Electrical", "Plumbing", "Furniture", "Cleanliness", "AC / Cooling", "Security", "Other"],
      default: "Other",
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    priority: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
    status: { type: String, enum: ["OPEN", "IN_PROGRESS", "ESCALATED", "RESOLVED"], default: "OPEN" },
    assignedStaff: { type: String, trim: true, default: "" },
    deadline: { type: Date, default: () => new Date(Date.now() + 48 * 3600 * 1000) },
    slaViolated: { type: Boolean, default: false },
    escalatedAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
    resolutionMinutes: { type: Number, default: null },
    resolutionNote: { type: String, trim: true, default: "" },
    history: {
      type: [
        {
          action: { type: String, required: true },
          actor: { type: String, default: "System" },
          note: { type: String, default: "" },
          timestamp: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

ComplaintSchema.index({ hostelCode: 1, category: 1, status: 1 });
ComplaintSchema.index({ studentRollNumber: 1, createdAt: -1 });

module.exports = mongoose.models.Complaint || mongoose.model("Complaint", ComplaintSchema);
