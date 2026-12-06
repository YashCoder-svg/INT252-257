const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
  {
    recipientRole: {
      type: String,
      enum: ["student", "admin"],
      required: true,
    },
    recipientRoll: {
      type: String,
      default: "",
      trim: true,
      uppercase: true,
    },
    type: {
      type: String,
      enum: [
        "APPLICATION_SUBMITTED",
        "APPLICATION_ALLOCATED",
        "APPLICATION_REJECTED",
        "PAYMENT_SUBMITTED",
        "PAYMENT_VERIFIED",
        "PAYMENT_REJECTED",
        "MATCH_INVITE",
        "MATCH_ACCEPTED",
        "SWAP_UPDATE",
        "MESS_SUBSCRIBED",
        "INFO",
      ],
      default: "INFO",
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NotificationSchema.index({ recipientRole: 1, recipientRoll: 1, createdAt: -1 });

module.exports =
  mongoose.models.Notification ||
  mongoose.model("Notification", NotificationSchema);
