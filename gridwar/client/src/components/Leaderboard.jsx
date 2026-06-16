import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import useGridStore from "../store/useGridStore";
import { formatCompactInt } from "../lib/utils";

export default function Leaderboard() {
  const leaderboard = useGridStore((s) => s.leaderboard);
  const setHighlightedUser = useGridStore((s) => s.setHighlightedUser);

  const onEnter = (username) => setHighlightedUser(username);
  const onLeave = () => setHighlightedUser(null);

  const prevRanksRef = useRef(new Map());
  const [movedUpSet, setMovedUpSet] = useState(() => new Set());

  // We compare previous rank to current rank so we only flash rows that truly moved upward.
  useEffect(() => {
    const moved = new Set();
    leaderboard.forEach((row, idx) => {
      const prev = prevRanksRef.current.get(row.username);
      if (typeof prev === "number" && prev > idx) moved.add(row.username);
    });

    if (moved.size > 0) {
      setMovedUpSet(moved);
      const t = setTimeout(() => setMovedUpSet(new Set()), 450);
      return () => clearTimeout(t);
    }
  }, [leaderboard]);

  // Snapshot ranks after each render cycle so next update has a stable baseline to compare.
  useEffect(() => {
    const m = new Map();
    leaderboard.forEach((row, idx) => m.set(row.username, idx));
    prevRanksRef.current = m;
  }, [leaderboard]);

  return (
    <aside className="h-full w-full bg-[#070712]/80 backdrop-blur border-l border-white/10 overflow-hidden">
      <div className="h-full p-4 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs tracking-[0.18em] mono text-white/70">
            TOP PLAYERS
          </div>
        </div>

        <div className="flex-1 overflow-auto pr-1">
          <AnimatePresence initial={false}>
            {leaderboard.map((row, idx) => (
              <motion.div
                key={row.username}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.18, delay: idx * 0.03 }}
                className="group cursor-default"
                onMouseEnter={() => onEnter(row.username)}
                onMouseLeave={onLeave}
              >
                <motion.div
                  layout
                  className="flex items-center gap-3 px-3 py-2 rounded-md border border-transparent group-hover:border-white/10 hover:bg-white/5 transition-colors"
                  animate={
                    movedUpSet.has(row.username)
                      ? { backgroundColor: "rgba(34,197,94,0.14)" }
                      : { backgroundColor: "rgba(255,255,255,0)" }
                  }
                  transition={{ duration: 0.25 }}
                >
                  <div className="w-7 text-xs text-white/60 font-mono">
                    {idx + 1}
                  </div>
                  <div
                    className="w-2.5 h-2.5 rounded-full shadow-[0_0_16px_rgba(255,255,255,0.08)]"
                    style={{ background: row.color || "#999" }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white/90 truncate">
                      {row.username}
                    </div>
                  </div>
                  <div className="text-sm text-white/80 font-semibold tabular-nums">
                    <motion.span key={row.score} layout>
                      {formatCompactInt(row.score)}
                    </motion.span>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="mt-3 text-xs text-white/50">
          Hover a player to highlight their cells.
        </div>
      </div>
    </aside>
  );
}

