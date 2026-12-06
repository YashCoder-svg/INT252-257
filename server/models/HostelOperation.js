const mongoose = require("mongoose");

const HostelOperationSchema = new mongoose.Schema(
  {
    operationId: { type: String, required: true, unique: true, trim: true },
    type: {
      type: String,
      enum: [
        "GATE_PASS",
        "LEAVE",
        "LATE_ENTRY",
        "TRANSFER",
        "CHECKOUT",
        "LOST_FOUND",
        "VISITOR",
        "INCIDENT",
        "STAFF_DUTY",
        "ANNOUNCEMENT",
        "INSPECTION",
      ],
      required: true,
    },
    studentRollNumber: { type: String, trim: true, uppercase: true, default: "" },
    studentName: { type: String, trim: true, default: "" },
    gender: { type: String, enum: ["Male", "Female", "Other", "ALL"], default: "ALL" },
    hostelCode: { type: String, trim: true, default: "" },
    roomNumber: { type: String, trim: true, default: "" },
    title: { type: String, required: true, trim: true },
    details: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "COMPLETED", "OPEN", "RESOLVED", "ACTIVE"],
      default: "PENDING",
    },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    createdBy: { type: String, trim: true, default: "System" },
    reviewedBy: { type: String, trim: true, default: "" },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

HostelOperationSchema.index({ type: 1, gender: 1, status: 1 });
HostelOperationSchema.index({ studentRollNumber: 1, createdAt: -1 });

module.exports = mongoose.models.HostelOperation || mongoose.model("HostelOperation", HostelOperationSchema);
