const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    participants: [
      {
        name: { type: String, required: true },
        color: String,
      },
    ],
    expenses: [
      {
        description: { type: String, required: true },
        amount: { type: Number, required: true },
        paidBy: { type: String, required: true },
        split: { type: Number, required: true },
        splitAmong: [{ type: String }],
        settled: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Group", groupSchema);