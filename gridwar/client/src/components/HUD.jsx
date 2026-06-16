import useGridStore from "../store/useGridStore";
import CooldownBar from "./CooldownBar";

export default function HUD() {
  const connectionStatus = useGridStore((s) => s.connectionStatus);
  const onlineCount = useGridStore((s) => s.onlineCount);
  const username = useGridStore((s) => s.username);
  const userColor = useGridStore((s) => s.userColor);
  const myCellCount = useGridStore((s) => s.myCellCount);

  // One normalized status object keeps the render branch-free when presence state changes often.
  const dot =
    connectionStatus === "connected"
      ? { bg: "#22c55e", glow: "rgba(34,197,94,0.55)", pulse: true }
      : connectionStatus === "reconnecting"
        ? { bg: "#f59e0b", glow: "rgba(245,158,11,0.5)", pulse: false }
        : { bg: "#ef4444", glow: "rgba(239,68,68,0.55)", pulse: false };

  return (
    <header className="h-14 px-4 flex items-center justify-between border-b border-white/10 bg-[#070712]/70 backdrop-blur">
      <div className="flex items-center gap-3 min-w-[220px]">
        <div className="relative">
          <style>{`
            @keyframes glitchMove {
              0% { transform: translate(0,0); opacity: 0.95; }
              12% { transform: translate(-1px, 0); opacity: 0.75; }
              25% { transform: translate(1px, 0); opacity: 0.85; }
              40% { transform: translate(-2px, 0); opacity: 0.7; }
              55% { transform: translate(2px, 0); opacity: 0.9; }
              100% { transform: translate(0,0); opacity: 1; }
            }
          `}</style>
          <div className="mono tracking-[0.14em] text-sm sm:text-base font-extrabold uppercase select-none">
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-violet-200">
              GRID WAR
            </span>
          </div>
          <div className="absolute inset-0 pointer-events-none">
            <span
              className="absolute left-0 top-0 text-cyan-300/60 animate-[glitchMove_2.2s_ease-in-out_infinite] blur-[0.2px]"
              style={{ clipPath: "inset(0 0 60% 0)" }}
            >
              GRID WAR
            </span>
            <span
              className="absolute left-0 top-0 text-violet-300/50 animate-[glitchMove_1.6s_ease-in-out_infinite]"
              style={{ clipPath: "inset(55% 0 0 0)" }}
            >
              GRID WAR
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex justify-center">
        <CooldownBar />
      </div>

      <div className="min-w-[220px] flex justify-end items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-white/90 select-none">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{
              background: dot.bg,
              boxShadow: `0 0 16px ${dot.glow}`,
              animation: dot.pulse ? "connectedPulse 1.1s ease-in-out infinite" : undefined,
            }}
            title={connectionStatus}
          />
          <span>{onlineCount} online</span>
        </div>

        {username ? (
          <div className="flex items-center gap-2 text-sm select-none">
            <div className="w-2 h-2 rounded-full" style={{ background: userColor }} />
            <div className="px-2 py-1 rounded-md border border-white/10 bg-white/5">
              {username}
            </div>
          </div>
        ) : (
          <div className="text-sm text-white/70 select-none">Not registered</div>
        )}

        <div className="hidden sm:block text-sm text-white/85 select-none">
          You own{" "}
          <span className="font-semibold mono tabular-nums">{myCellCount}</span>{" "}
          cells
        </div>
      </div>
    </header>
  );
}

