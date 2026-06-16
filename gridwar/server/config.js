const mongoose = require("mongoose");

const GRID_COLS = 40;
const GRID_ROWS = 30;
const TOTAL_CELLS = GRID_COLS * GRID_ROWS;
const CELL_COOLDOWN_MS = 5000;
const CELL_LOCK_MS = 3000;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGODB_URI in environment");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("Failed to connect to MongoDB", error);
    process.exit(1);
  }
}

module.exports = {
  connectDB,
  GRID_COLS,
  GRID_ROWS,
  TOTAL_CELLS,
  CELL_COOLDOWN_MS,
  CELL_LOCK_MS,
};
