import clsx from "clsx";
import { motion } from "framer-motion";
import { memo } from "react";
import useGridStore from "../store/useGridStore";

function CrownIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 7l4 4 4-8 4 8 4-4v14H4V7z" />
    </svg>
  );
}

function Cell({
  cell,
  index,
  onCapture,
  isHighlighted,
  recentlyUpdated,
  rippleDim,
  shake,
}) {
  const username = useGridStore((s) => s.username);

  const owner = cell?.owner ?? null;
  const isClaimed = !!owner;
  const isOwn = isClaimed && username && owner === username;

  const baseBg = isClaimed ? cell.color : "#16213e";
  const glowColor = isClaimed ? cell.color : "#54A0FF";

  return (
    <motion.div
      role="button"
      tabIndex={0}
      initial={false}
      animate={
        recentlyUpdated && isClaimed
          ? { scale: [1, 1.3, 1] }
          : { scale: 1 }
      }
      transition={
        recentlyUpdated && isClaimed
          ? { duration: 0.3, ease: "easeOut" }
          : { duration: 0.12 }
      }
      onClick={() => onCapture(index)}
      className={clsx(
        "relative aspect-square border border-[rgba(255,255,255,0.08)] overflow-hidden select-none",
        "bg-transparent rounded-[3px]",
        "group cursor-pointer",
        !isClaimed && "hover:bg-white/5",
        isHighlighted && "ring-2 ring-white/80 border-white/40 z-[2]",
        isOwn && "shadow-[inset_0_0_20px_rgba(255,255,255,0.06)]",
        rippleDim && "ripple-dim",
        shake && "cell-shake"
      )}
      style={{
        background: isClaimed ? baseBg : "#16213e",
        boxShadow:
          recentlyUpdated && isClaimed
            ? `0 0 22px ${glowColor}, inset 0 0 18px rgba(255,255,255,0.08)`
            : undefined,
      }}
    >
      {!isClaimed ? (
        <div className="absolute inset-0 border border-white/10 opacity-0 group-hover:opacity-100 animate-pulse" />
      ) : null}

      {isClaimed ? (
        <div className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-1 text-[10px] rounded-md bg-black/70 border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity z-[5]">
          {owner}
        </div>
      ) : null}

      {isOwn ? (
        <div className="absolute top-1 right-1 text-white/90 drop-shadow pointer-events-none">
          <CrownIcon />
        </div>
      ) : null}
    </motion.div>
  );
}

export default memo(
  Cell,
  // Most cells are unchanged per socket event, so we skip render unless relevant props moved.
  (prev, next) =>
    prev.cell === next.cell &&
    prev.isHighlighted === next.isHighlighted &&
    prev.recentlyUpdated === next.recentlyUpdated &&
    prev.rippleDim === next.rippleDim &&
    prev.shake === next.shake &&
    prev.onCapture === next.onCapture
);

