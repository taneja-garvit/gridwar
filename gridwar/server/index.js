require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
const routes = require("./routes");
const { initGrid } = require("./grid");
const { connectDB } = require("./config");

const { setupSocketHandlers } = require("./socket");

const PORT = Number(process.env.PORT || 3001);
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const app = express();
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());
app.use(routes);

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
  },
});

setupSocketHandlers(io);

async function start() {
  await connectDB();
  // We initialize once at boot so clients never render half-empty grids after restarts.
  await initGrid();
  server.listen(PORT, () => {
    console.log(`Gridwar server listening on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
