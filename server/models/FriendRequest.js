const mongoose = require("mongoose");

const FriendRequestSchema = new mongoose.Schema(
  {
    pairingToken: { type: String, required: true, unique: true },
    fromRollNumber: { type: String, required: true, trim: true, uppercase: true },
    fromName: { type: String, default: "LPU Student", trim: true },
    toRollNumber: { type: String, required: true, trim: true, uppercase: true },
    toName: { type: String, default: "Matched Roommate", trim: true },
    message: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "allocated"],
      default: "pending",
    },
    compatibilityScore: { type: Number, default: 85 },
    allocatedRoomNumber: { type: String, default: "" },
    allocatedHostelName: { type: String, default: "" },
  },
  { timestamps: true }
);

FriendRequestSchema.index({ fromRollNumber: 1, toRollNumber: 1 });

module.exports =
  mongoose.models.FriendRequest ||
  mongoose.model("FriendRequest", FriendRequestSchema);
