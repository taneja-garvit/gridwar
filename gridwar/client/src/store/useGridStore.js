import { create } from "zustand";
import { makeId } from "../lib/utils";

const useGridStore = create((set, get) => ({
  // Connection
  socket: null,
  connected: false,
  connectionStatus: "disconnected", // "connected" | "reconnecting" | "disconnected"
  userId: null,

  // User identity
  username: null,
  userColor: null,
  isRegistered: false,

  // Grid
  cells: [],

  // UI state
  onlineCount: 0,
  notifications: [],
  cooldownUntil: null,
  highlightedUser: null,
  shakeCellIndex: null,

  // Leaderboard
  leaderboard: [],

  // Stats
  myCellCount: 0,

  // Actions
  setSocket: (socket) => set({ socket }),
  setConnected: (bool) =>
    set({
      connected: bool,
      connectionStatus: bool ? "connected" : "disconnected",
    }),
  setConnectionStatus: (status) =>
    set({
      connectionStatus: status,
      connected: status === "connected",
    }),
  setUserId: (id) => set({ userId: id }),

  setUser: (username, color) =>
    set(() => {
      console.log("[grid-store] setUser called", { username, color });
      return {
        username,
        color,
        userColor: color,
        isRegistered: true,
      };
    }),

  initGrid: (cells) =>
    set(() => ({
      cells: cells || [],
    })),

  updateCell: (cell) =>
    set((state) => {
      const idx = state.cells.findIndex((c) => c.index === cell.index);
      if (idx === -1) return state;
      // Copying one slot instead of rebuilding the whole grid keeps React.memo effective.
      const next = state.cells.slice();
      next[idx] = { ...next[idx], ...cell };
      return { cells: next };
    }),

  setOnlineCount: (n) => set({ onlineCount: n }),

  addNotification: (message, type = "info") => {
    const id = makeId();
    set((state) => ({
      notifications: [...state.notifications, { id, message, type }],
    }));

    setTimeout(() => {
      // Timeout-based cleanup avoids dangling toasts when users don't manually dismiss them.
      get().removeNotification(id);
    }, 3000);
  },

  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  setCooldown: (cooldownMs) =>
    set(() => ({
      cooldownUntil: Date.now() + cooldownMs,
    })),

  setHighlightedUser: (username) => set({ highlightedUser: username }),

  shakeLockedCell: (cellIndex) => {
    set({ shakeCellIndex: cellIndex });
    setTimeout(() => {
      const current = get().shakeCellIndex;
      // Guard avoids clearing a newer shake request if the user spam-clicks different cells.
      if (current === cellIndex) set({ shakeCellIndex: null });
    }, 350);
  },

  updateLeaderboard: (data) => set({ leaderboard: data || [] }),

  computeMyCellCount: () => {
    // Derived count is computed once per relevant update so UI reads a plain number cheaply.
    const { username, cells } = get();
    const count =
      username && cells
        ? cells.reduce((acc, c) => acc + (c.owner === username ? 1 : 0), 0)
        : 0;
    set({ myCellCount: count });
  },
}));

export default useGridStore;

