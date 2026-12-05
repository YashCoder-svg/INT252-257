const mongoose = require("mongoose");

const EmailLogSchema = new mongoose.Schema(
  {
    recipientEmail: { type: String, required: true, trim: true, lowercase: true },
    recipientRoll: { type: String, trim: true, uppercase: true, default: "" },
    recipientName: { type: String, trim: true, default: "LPU Student" },
    from: { type: String, trim: true, default: "LPU Hostel Administration <hostel.office@lpu.co.in>" },
    subject: { type: String, required: true, trim: true },
    text: { type: String, default: "" },
    html: { type: String, default: "" },
    type: {
      type: String,
      enum: ["BOOKING_APPROVAL", "GROUP_BOOKING_APPROVAL", "ROOM_SWAP_APPROVAL", "TEST_EMAIL"],
      default: "BOOKING_APPROVAL",
    },
    referenceId: { type: String, trim: true, default: "" },
    hostelCode: { type: String, trim: true, default: "" },
    roomNumber: { type: String, trim: true, default: "" },
    acType: { type: String, trim: true, default: "" },
    roomType: { type: String, trim: true, default: "" },
    totalBeds: { type: Number, default: 0 },
    occupiedSeats: { type: Number, default: 0 },
    vacantSeats: { type: Number, default: 0 },
    existingRoommates: { type: Array, default: [] },
    mode: { type: String, enum: ["smtp", "ethereal", "local-log"], default: "local-log" },
    messageId: { type: String, default: "" },
    previewUrl: { type: String, default: "" },
    status: { type: String, enum: ["SENT", "FAILED", "SKIPPED"], default: "SENT" },
    errorMessage: { type: String, default: "" },
    sentAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

EmailLogSchema.index({ recipientRoll: 1, sentAt: -1 });
EmailLogSchema.index({ recipientEmail: 1, sentAt: -1 });

module.exports = mongoose.models.EmailLog || mongoose.model("EmailLog", EmailLogSchema);
