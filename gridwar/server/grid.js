const { TOTAL_CELLS, CELL_COOLDOWN_MS, CELL_LOCK_MS } = require("./config");
const Cell = require("./models/Cell");
const User = require("./models/User");

async function initGrid() {
  const count = await Cell.countDocuments();
  if (count >= TOTAL_CELLS) {
    return;
  }

  const docs = [];
  for (let i = 0; i < TOTAL_CELLS; i += 1) {
    docs.push({
      index: i,
      owner: null,
      color: null,
      capturedAt: null,
      lockedUntil: null,
    });
  }

  try {
    await Cell.insertMany(docs, { ordered: false });
  } catch (error) {
    // Multiple instances can initialize together; duplicate-key means another one already filled gaps.
    if (error?.code !== 11000) {
      throw error;
    }
  }
}

async function getAllCells() {
  let cells = await Cell.find({}).sort({ index: 1 }).lean();
  if (cells.length < TOTAL_CELLS) {
    await initGrid();
    cells = await Cell.find({}).sort({ index: 1 }).lean();
  }
  return cells;
}

async function captureCell(cellIndex, userId, username, color) {
  const now = new Date();

  const user = await User.findOne({ userId }).lean();
  if (user?.cooldownUntil && user.cooldownUntil > now) {
    return { success: false, reason: "cooldown" };
  }

  // We fetch the pre-update document from the winning atomic update so previousOwner is exact.
  const previousCell = await Cell.findOneAndUpdate(
    {
      index: cellIndex,
      $or: [{ lockedUntil: null }, { lockedUntil: { $lte: now } }],
    },
    {
      $set: {
        owner: username,
        color,
        capturedAt: now,
        lockedUntil: new Date(now.getTime() + CELL_LOCK_MS),
      },
    },
    { new: false }
  );

  if (!previousCell) {
    return { success: false, reason: "locked" };
  }

  const previousOwner = previousCell.owner || null;

  // Recount from source-of-truth cell ownership to avoid drift when recaptures happen quickly.
  if (previousOwner && previousOwner !== username) {
    const previousOwnerCount = await Cell.countDocuments({ owner: previousOwner });
    await User.updateMany(
      { username: previousOwner },
      { $set: { cellCount: previousOwnerCount } }
    );
  }

  const cooldownUntil = new Date(now.getTime() + CELL_COOLDOWN_MS);
  const currentOwnerCount = await Cell.countDocuments({ owner: username });
  await User.findOneAndUpdate(
    { userId },
    {
      $set: {
        cooldownUntil,
        username,
        color,
        cellCount: currentOwnerCount,
      },
    },
    { upsert: true, new: true }
  );

  const updatedCell = await Cell.findOne({ index: cellIndex }).lean();

  return {
    success: true,
    cell: updatedCell,
  };
}

async function getLeaderboard() {
  const rows = await User.find({ cellCount: { $gt: 0 } })
    .sort({ cellCount: -1 })
    .limit(10)
    .select("username color cellCount -_id")
    .lean();

  return rows.map((row) => ({
    username: row.username,
    color: row.color,
    score: row.cellCount,
  }));
}

module.exports = {
  initGrid,
  getAllCells,
  captureCell,
  getLeaderboard,
};
