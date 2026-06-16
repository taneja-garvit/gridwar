const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    userId: { type: String, unique: true, required: true },
    username: { type: String, required: true },
    color: { type: String, required: true },
    cooldownUntil: { type: Date, default: null },
    cellCount: { type: Number, default: 0 },
  },
  { versionKey: false }
);

userSchema.index({ userId: 1 });
userSchema.index({ username: 1 });

module.exports = mongoose.model("User", userSchema);
