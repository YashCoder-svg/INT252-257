const mongoose = require("mongoose");

const authSchema = new mongoose.Schema(
  {
    rollNumber: {
      type: String,
      required: true,
      unique: true,
      ref: "Student",
    },
    passwordHash: {
      type: String,
      required: true,
    },
    activeSessionId: {
      type: String,
      default: null,
    },
    sessionLastSeen: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Auth || mongoose.model("Auth", authSchema);