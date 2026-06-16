import { useEffect, useMemo, useState } from "react";
import { clamp } from "../lib/utils";

export function useCooldown(cooldownUntil, cooldownMs) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [progress, setProgress] = useState(1);
  const [isActive, setIsActive] = useState(false);

  // Deriving start time once keeps each animation tick focused on just "now vs end" math.
  const startTime = useMemo(() => {
    if (!cooldownUntil || !cooldownMs) return null;
    return cooldownUntil - cooldownMs;
  }, [cooldownUntil, cooldownMs]);

  // requestAnimationFrame keeps countdown motion smooth without hard-coding timer intervals.
  useEffect(() => {
    let raf = null;

    const tick = () => {
      if (!cooldownUntil || !startTime) {
        setIsActive(false);
        setSecondsLeft(0);
        setProgress(1);
        return;
      }

      const now = Date.now();
      const remainingMs = cooldownUntil - now;
      const elapsedMs = now - startTime;

      const nextIsActive = remainingMs > 0;
      const nextSecondsLeft = Math.max(0, Math.ceil(remainingMs / 1000));
      const nextProgress = clamp(elapsedMs / cooldownMs, 0, 1);

      setIsActive(nextIsActive);
      setSecondsLeft(nextSecondsLeft);
      setProgress(nextProgress);

      if (nextIsActive) {
        raf = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [cooldownUntil, cooldownMs, startTime]);

  return { secondsLeft, progress, isActive };
}

