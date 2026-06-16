const express = require("express");
const { getAllCells, getLeaderboard } = require("./grid");

const router = express.Router();

router.get("/api/grid", async (req, res) => {
  try {
    // Keeping a REST snapshot route helps clients recover after websocket reconnects.
    const grid = await getAllCells();
    res.json({ grid });
  } catch (error) {
    res.status(500).json({ error: "failed_to_fetch_grid" });
  }
});

router.get("/api/leaderboard", async (req, res) => {
  try {
    // This endpoint doubles as a quick sanity check when debugging score drift.
    const leaderboard = await getLeaderboard();
    res.json({ leaderboard });
  } catch (error) {
    res.status(500).json({ error: "failed_to_fetch_leaderboard" });
  }
});

module.exports = router;
