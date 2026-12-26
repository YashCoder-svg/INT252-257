const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema(
  {
    paymentId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    applicationId: {
      type: String,
      trim: true,
      default: "",
    },
    studentRollNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    hostelName: {
      type: String,
      trim: true,
      default: "",
    },
    roomNumber: {
      type: String,
      trim: true,
      default: "",
    },
    hostelFee: {
      type: Number,
      required: true,
      min: 0,
      default: 95000,
    },
    messFee: {
      type: Number,
      required: true,
      min: 0,
      default: 42000,
    },
    securityDeposit: {
      type: Number,
      required: true,
      min: 0,
      default: 5000,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
      default: 142000,
    },
    paymentMethod: {
      type: String,
      enum: ["UPI", "Card", "NetBanking", "Challan", "Razorpay"],
      default: "UPI",
    },
    gateway: {
      type: String,
      trim: true,
      default: "Manual",
    },
    razorpayOrderId: {
      type: String,
      trim: true,
      default: "",
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
      default: "",
    },
    razorpaySignature: {
      type: String,
      trim: true,
      default: "",
    },
    transactionRef: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["PENDING", "PAID", "VERIFIED", "DISAPPROVED", "FAILED", "REFUND_REQUESTED", "REFUNDED"],
      default: "PAID",
    },
    invoiceNumber: {
      type: String,
      trim: true,
      default: "",
    },
    dueDate: {
      type: Date,
      default: null,
    },
    latePenalty: {
      type: Number,
      min: 0,
      default: 0,
    },
    refundReason: {
      type: String,
      trim: true,
      default: "",
    },
    refundRequestedAt: {
      type: Date,
      default: null,
    },
    reminderSentAt: {
      type: Date,
      default: null,
    },
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
    paidAt: {
      type: Date,
      default: Date.now,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    verifiedBy: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

PaymentSchema.index({ studentRollNumber: 1, createdAt: -1 });
PaymentSchema.index({ applicationId: 1 });

module.exports =
  mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);
