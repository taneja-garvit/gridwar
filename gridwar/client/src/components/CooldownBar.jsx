import { useMemo } from "react";
import { useCooldown } from "../hooks/useCooldown";
import useGridStore from "../store/useGridStore";
import { clamp } from "../lib/utils";

const CELL_COOLDOWN_MS = 5000;

export default function CooldownBar() {
  const cooldownUntil = useGridStore((s) => s.cooldownUntil);
  const userColor = useGridStore((s) => s.userColor);

  const cooldown = useCooldown(cooldownUntil, CELL_COOLDOWN_MS);

  // Memoizing here avoids style churn while the rAF timer updates progress every frame.
  const barColor = useMemo(() => userColor || "#54A0FF", [userColor]);

  const fillWidth = `${Math.round(clamp(cooldown.progress, 0, 1) * 100)}%`;
  const text = cooldown.isActive
    ? `Cooldown: ${cooldown.secondsLeft}s`
    : "Ready to capture!";

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <div className="w-[360px] max-w-[52vw] relative">
        <div className="h-2 rounded-full bg-white/10 overflow-hidden border border-white/10">
          <div
            className={`h-full transition-[width] duration-150 rounded-full ${
              cooldown.isActive ? "" : "bg-green-400"
            }`}
            style={{
              width: cooldown.isActive ? fillWidth : "100%",
              background: cooldown.isActive ? barColor : "#22c55e",
            }}
          />
        </div>
        <div className="mt-2 text-xs text-white/80 text-center select-none">
          {text}
        </div>
      </div>
    </div>
  );
}

