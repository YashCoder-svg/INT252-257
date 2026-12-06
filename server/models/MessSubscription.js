const mongoose = require("mongoose");

const MessSubscriptionSchema = new mongoose.Schema(
  {
    studentRollNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    studentName: { type: String, required: true, trim: true },
    planId: { type: String, required: true },
    planName: { type: String, required: true },
    dietType: {
      type: String,
      enum: ["Veg", "Non-Veg", "Jain / Special", "High-Protein Gym"],
      default: "Veg",
    },
    annualFee: { type: Number, required: true },
    messBlock: { type: String, default: "Central Dining Hall" },
    status: {
      type: String,
      enum: ["PENDING_VERIFICATION", "ACTIVE", "CANCELLED"],
      default: "PENDING_VERIFICATION",
    },
    remarks: { type: String, default: "" },
  },
  { timestamps: true }
);

MessSubscriptionSchema.index({ studentRollNumber: 1, status: 1 });

module.exports =
  mongoose.models.MessSubscription ||
  mongoose.model("MessSubscription", MessSubscriptionSchema);
