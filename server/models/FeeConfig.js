const mongoose = require("mongoose");

const FeeConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    roomType: { type: String, enum: ["Single", "Double", "Triple", "Quad"], required: true },
    acType: { type: String, enum: ["AC", "Non-AC"], required: true },
    hostelFee: { type: Number, required: true, min: 0 },
    messFee: { type: Number, required: true, min: 0, default: 42000 },
    securityDeposit: { type: Number, required: true, min: 0, default: 5000 },
    latePenaltyPerDay: { type: Number, min: 0, default: 250 },
    dueDateDays: { type: Number, min: 1, default: 15 },
    updatedBy: { type: String, default: "Warden" },
  },
  { timestamps: true }
);

module.exports = mongoose.models.FeeConfig || mongoose.model("FeeConfig", FeeConfigSchema);
