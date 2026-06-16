const mongoose = require("mongoose");

const cellSchema = new mongoose.Schema(
  {
    index: { type: Number, unique: true, required: true },
    owner: { type: String, default: null },
    color: { type: String, default: null },
    capturedAt: { type: Date, default: null },
    lockedUntil: { type: Date, default: null },
  },
  { versionKey: false }
);

cellSchema.index({ index: 1 });

module.exports = mongoose.model("Cell", cellSchema);
