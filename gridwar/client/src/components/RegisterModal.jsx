import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import useGridStore from "../store/useGridStore";
import { PRESET_COLORS } from "../lib/colors";
import { validateUsername } from "../lib/utils";

export default function RegisterModal({ register }) {
  const isRegistered = useGridStore((s) => s.isRegistered);
  const usernameFromStore = useGridStore((s) => s.username);

  const [username, setUsername] = useState(usernameFromStore || "");
  const [color, setColor] = useState(PRESET_COLORS[0]);

  // We validate eagerly so submit never sends data the server will reject anyway.
  const isValid = useMemo(() => validateUsername(username), [username]);

  return (
    <AnimatePresence>
      {!isRegistered ? (
        <motion.div
          className="fixed inset-0 z-[9998] bg-black/70 backdrop-blur flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full max-w-[520px] rounded-2xl border border-white/10 bg-[#0b0b13] shadow-[0_0_50px_rgba(255,255,255,0.06)] overflow-hidden"
            initial={{ scale: 0.98, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.98, y: 12 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
          >
            <div className="p-5 border-b border-white/10">
              <div className="font-mono uppercase tracking-[0.18em] text-xs text-white/70">
                CLAIM YOUR TERRITORY
              </div>
              <h2 className="mt-2 text-xl font-bold">Enter the Grid</h2>
              <p className="text-sm text-white/70 mt-1">
                Pick a username and a color. Then capture cells.
              </p>
            </div>

            <form
              className="p-5 flex flex-col gap-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!isValid) return;
                register(username, color);
              }}
            >
              <div>
                <label className="block text-sm text-white/80 mb-2">
                  Username
                </label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={16}
                  placeholder="e.g. sky_warrior"
                  className="w-full px-3 py-2 rounded-md bg-white/5 border border-white/10 outline-none focus:border-white/30"
                />
                <div className="mt-2 text-xs text-white/60">
                  Alphanumeric + underscores only (max 16).
                </div>
              </div>

              <div>
                <div className="text-sm text-white/80 mb-2">Choose a color</div>
                <div className="grid grid-cols-6 gap-2">
                  {PRESET_COLORS.map((c) => {
                    const selected = c === color;
                    return (
                      <motion.button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={`relative w-full aspect-square rounded-md border overflow-hidden ${
                          selected
                            ? "border-white/80 ring-2 ring-white/30"
                            : "border-white/10 hover:border-white/30"
                        }`}
                        aria-label={`Color ${c}`}
                        whileTap={{ scale: 0.96 }}
                      >
                        <div className="absolute inset-0" style={{ background: c }} />
                        <motion.div
                          className="absolute inset-0"
                          style={{ background: c, filter: "brightness(1.25)" }}
                          initial={false}
                          animate={
                            selected
                              ? { scale: 1.35, opacity: 0.55 }
                              : { scale: 0.2, opacity: 0 }
                          }
                          transition={{ type: "spring", stiffness: 260, damping: 22 }}
                        />
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="text-xs text-white/60">
                  Selected:{" "}
                  <span className="font-semibold" style={{ color }}>
                    {color}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={!isValid}
                  className={`px-4 py-2 rounded-md font-semibold border transition ${
                    isValid
                      ? "bg-white/10 border-white/20 hover:bg-white/15"
                      : "bg-white/5 border-white/10 text-white/40 cursor-not-allowed"
                  }`}
                >
                  Enter the Grid
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

