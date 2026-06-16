import { useCallback, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import useGridStore from "../store/useGridStore";
import { GRID_COLS, GRID_ROWS } from "../lib/constants";

const DEFAULT_SERVER_URL = "http://localhost:3001";

// Mapping backend reasons to UX copy here keeps event handlers focused on state transitions.
function reasonToToast(reason) {
  switch (reason) {
    case "not_registered":
      return { message: "Choose a name first!", type: "info" };
    case "cooldown":
      return { message: "On cooldown. Please wait a moment.", type: "error" };
    case "locked":
      return { message: "Cell is locked. Try another one.", type: "error" };
    default:
      return { message: "Capture failed. Please try again.", type: "error" };
  }
}

export function useSocket() {
  const socketRef = useRef(null);

  const setSocket = useGridStore((s) => s.setSocket);
  const setConnectionStatus = useGridStore((s) => s.setConnectionStatus);
  const setUserId = useGridStore((s) => s.setUserId);
  const initGrid = useGridStore((s) => s.initGrid);
  const updateCell = useGridStore((s) => s.updateCell);
  const computeMyCellCount = useGridStore((s) => s.computeMyCellCount);
  const setOnlineCount = useGridStore((s) => s.setOnlineCount);
  const addNotification = useGridStore((s) => s.addNotification);
  const setCooldown = useGridStore((s) => s.setCooldown);
  const updateLeaderboard = useGridStore((s) => s.updateLeaderboard);
  const setUser = useGridStore((s) => s.setUser);
  const shakeLockedCell = useGridStore((s) => s.shakeLockedCell);
  const TOTAL_CELLS = GRID_COLS * GRID_ROWS;

  useEffect(() => {
    const serverUrl =
      import.meta.env.VITE_SERVER_URL || DEFAULT_SERVER_URL;

    // Centralizing socket setup in one hook prevents duplicate connections across components.
    const socket = io(serverUrl, {
      transports: ["websocket"],
    });
    socketRef.current = socket;
    setSocket(socket);

    setConnectionStatus("reconnecting");

    socket.on("connect", () => setConnectionStatus("connected"));
    socket.on("disconnect", () => setConnectionStatus("disconnected"));
    socket.io.on("reconnect_attempt", () => setConnectionStatus("reconnecting"));
    socket.io.on("reconnect_error", () => setConnectionStatus("reconnecting"));

    socket.on("init", async ({ userId, grid, leaderboard, onlineCount }) => {
      const safeGrid = Array.isArray(grid) ? grid : [];
      if (safeGrid.length !== TOTAL_CELLS) {
        addNotification("Grid sync incomplete, retrying...", "info");
      }
      initGrid(safeGrid);
      setUserId(userId);
      if (typeof onlineCount === "number") {
        setOnlineCount(onlineCount);
      }
      updateLeaderboard(leaderboard);
      computeMyCellCount();
    });

    socket.on("user:joined", ({ count }) => {
      setOnlineCount(count);
    });

    socket.on("user:left", ({ count }) => {
      setOnlineCount(count);
    });

    socket.on("leaderboard:updated", (data) => {
      updateLeaderboard(data);
    });

    socket.on("cell:updated", (cell) => {
      // Timestamp lets the grid detect "just changed" cells without diffing every property.
      updateCell({
        ...cell,
        recentlyUpdatedAt: Date.now(),
      });
      computeMyCellCount();
    });

    socket.on("capture:success", ({ cooldownMs }) => {
      setCooldown(cooldownMs);
    });

    socket.on("capture:error", ({ reason, cellIndex }) => {
      const toast = reasonToToast(reason);
      addNotification(toast.message, toast.type);
      if (reason === "locked" && typeof cellIndex === "number") {
        shakeLockedCell(cellIndex);
      }
    });

    socket.on("register:success", ({ success, userId }) => {
      if (!success) return;
      const { username, userColor } = useGridStore.getState();
      if (username && userColor) {
        setUser(username, userColor);
      }
      if (userId) setUserId(userId);
      computeMyCellCount();
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [
    addNotification,
    computeMyCellCount,
    initGrid,
    TOTAL_CELLS,
    setCooldown,
    setConnectionStatus,
    setOnlineCount,
    setSocket,
    setUserId,
    shakeLockedCell,
    updateCell,
    updateLeaderboard,
  ]);

  // Stable reference prevents avoidable re-renders anywhere this callback is passed down.
  const register = useCallback(
    (username, color) => {
      const socket = socketRef.current;
      if (!socket) return;

      socket.emit(
        "user:register",
        { username, color },
        (response) => {
          if (response?.success) {
            if (response.userId) setUserId(response.userId);
            setUser(username, color);
            computeMyCellCount();
          } else {
            addNotification("Registration failed. Please try again.", "error");
          }
        }
      );
    },
    [addNotification, computeMyCellCount, setUser, setUserId]
  );

  // Stable reference so Grid/Cell memoization does not get invalidated on each render.
  const sendCapture = useCallback((cellIndex) => {
    const socket = socketRef.current;
    if (!socket) return;
    socket.emit("cell:capture", { cellIndex });
  }, []);

  return { register, sendCapture };
}

