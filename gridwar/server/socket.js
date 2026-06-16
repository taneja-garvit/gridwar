const { v4: uuidv4 } = require("uuid");
const { CELL_COOLDOWN_MS, TOTAL_CELLS } = require("./config");
const { getAllCells, getLeaderboard, captureCell } = require("./grid");
const User = require("./models/User");

function setupSocketHandlers(io) {
  // One place for all realtime handlers keeps REST and socket concerns from drifting apart.
  io.on("connection", async (socket) => {
    socket.userId = socket.handshake.auth?.userId || uuidv4();

    socket.username = null;
    socket.color = null;

    const [grid, leaderboard] = await Promise.all([
      getAllCells(),
      getLeaderboard(),
    ]);

    socket.emit("init", {
      userId: socket.userId,
      grid: Array.isArray(grid) ? grid.slice(0, TOTAL_CELLS) : [],
      leaderboard,
      onlineCount: io.engine.clientsCount,
    });

    io.emit("user:joined", { count: io.engine.clientsCount });

    socket.on("user:register", async ({ username, color }, ack) => {
      socket.username = username;
      socket.color = color;
      socket.userId = socket.userId || uuidv4();

      await User.findOneAndUpdate(
        { userId: socket.userId },
        { $set: { username, color }, $setOnInsert: { cellCount: 0 } },
        { upsert: true }
      );

      // We support callback-ack and event-ack so thin clients can stay simple.
      const payload = { success: true, userId: socket.userId };
      if (typeof ack === "function") {
        ack(payload);
      } else {
        socket.emit("register:success", payload);
      }
    });

    socket.on("cell:capture", async ({ cellIndex }) => {
      if (!socket.username) {
        socket.emit("capture:error", { reason: "not_registered", cellIndex });
        return;
      }

      const result = await captureCell(
        cellIndex,
        socket.userId,
        socket.username,
        socket.color
      );

      if (result.success) {
        // We emit to ALL clients (including sender) so the initiator also gets server-confirmed
        // state from the same path as everyone else instead of relying on local optimistic UI.
        io.emit("cell:updated", result.cell);
        io.emit("leaderboard:updated", await getLeaderboard());
        socket.emit("capture:success", {
          cellIndex,
          cooldownMs: CELL_COOLDOWN_MS,
        });
      } else {
        socket.emit("capture:error", {
          reason: result.reason,
          cellIndex,
        });
      }
    });

    socket.on("disconnect", () => {
      io.emit("user:left", { count: io.engine.clientsCount });
    });
  });
}

module.exports = { setupSocketHandlers };
