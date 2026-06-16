import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useGridStore from "../store/useGridStore";
import { GRID_COLS, GRID_ROWS } from "../lib/constants";
import Cell from "./Cell";
import { clamp } from "../lib/utils";

export default function Grid({ onCapture }) {
  const cells = useGridStore((s) => s.cells);
  const isRegistered = useGridStore((s) => s.isRegistered);
  const highlightedUser = useGridStore((s) => s.highlightedUser);
  const addNotification = useGridStore((s) => s.addNotification);
  const shakeCellIndex = useGridStore((s) => s.shakeCellIndex);

  const [recentlyUpdated, setRecentlyUpdated] = useState(() => new Set());
  const timersRef = useRef(new Map());
  const [rippleCenter, setRippleCenter] = useState(null);
  const rippleTimerRef = useRef(null);

  const prevCapturedAtRef = useRef([]);

  const viewportRef = useRef(null);
  const spaceDownRef = useRef(false);
  const [spaceDown, setSpaceDown] = useState(false);
  const dragRef = useRef({
    dragging: false,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
  });

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  const minimapCells = useMemo(() => cells, [cells]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === "Space") {
        spaceDownRef.current = true;
        setSpaceDown(true);
      }
    };
    const onKeyUp = (e) => {
      if (e.code === "Space") {
        spaceDownRef.current = false;
        setSpaceDown(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  // Diffing capturedAt values lets us trigger effects only for cells that actually changed.
  useEffect(() => {
    if (!cells || cells.length === 0) return;
    if (prevCapturedAtRef.current.length === 0) {
      prevCapturedAtRef.current = cells.map((c) => c.capturedAt);
      return;
    }

    for (let i = 0; i < cells.length; i += 1) {
      const prev = prevCapturedAtRef.current[i];
      const next = cells[i]?.capturedAt;
      if (prev !== next) {
        const idx = cells[i].index ?? i;
        if (next !== null && next !== undefined) {
          // Manhattan distance keeps the ripple to orthogonal neighbors (N/S/E/W), which
          // reads cleaner than including diagonals on a dense grid.
          setRippleCenter(idx);
          if (rippleTimerRef.current) clearTimeout(rippleTimerRef.current);
          rippleTimerRef.current = setTimeout(() => setRippleCenter(null), 220);

          const existing = timersRef.current.get(idx);
          if (existing) clearTimeout(existing);

          setRecentlyUpdated((prevSet) => {
            const s = new Set(prevSet);
            s.add(idx);
            return s;
          });

          const t = setTimeout(() => {
            setRecentlyUpdated((prevSet) => {
              const s = new Set(prevSet);
              s.delete(idx);
              return s;
            });
            timersRef.current.delete(idx);
          }, 400);
          timersRef.current.set(idx, t);
        }
      }
    }

    prevCapturedAtRef.current = cells.map((c) => c.capturedAt);
  }, [cells]);

  useEffect(() => {
    return () => {
      if (rippleTimerRef.current) clearTimeout(rippleTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onPointerMove = (e) => {
      if (!dragRef.current.dragging) return;

      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;

      // We pan in screen pixels so drag speed feels consistent regardless of zoom level.
      setPan({
        x: dragRef.current.startPanX + dx,
        y: dragRef.current.startPanY + dy,
      });
    };

    const onPointerUp = () => {
      dragRef.current.dragging = false;
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = -e.deltaY;
    const nextZoom = clamp(zoom * (1 + delta / 800), 0.5, 2.5);
    setZoom(nextZoom);
  };

  const gridTemplateColumns = `repeat(${GRID_COLS}, minmax(0, 1fr))`;

  // Stable reference so Cell's React.memo doesn't re-render on every grid update.
  const handleCapture = useCallback(
    (cellIndex) => {
      if (!isRegistered) {
        addNotification("Choose a name first!", "info");
        return;
      }
      onCapture(cellIndex);
    },
    [addNotification, isRegistered, onCapture]
  );

  return (
    <section className="relative h-full min-h-0 w-full overflow-hidden">
      <div
        ref={viewportRef}
        className="absolute inset-0 overflow-hidden bg-[#0d1022]"
        onWheel={handleWheel}
        onPointerDown={(e) => {
          if (!spaceDown) return;
          dragRef.current.dragging = true;
          dragRef.current.startX = e.clientX;
          dragRef.current.startY = e.clientY;
          dragRef.current.startPanX = pan.x;
          dragRef.current.startPanY = pan.y;
        }}
        style={{ cursor: spaceDown ? "grab" : "default" }}
      >
        <div
          className="absolute inset-0"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "0 0",
          }}
        >
          <div
            className="grid select-none"
            style={{
              width: "100%",
              height: "100%",
              gridTemplateColumns,
              gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
            }}
          >
            {cells.map((cell, idx) => {
              const cellIndex = cell.index ?? idx;
              const isHighlighted =
                highlightedUser && cell.owner === highlightedUser;
              const rippleDim =
                rippleCenter !== null &&
                Math.abs((cellIndex % GRID_COLS) - (rippleCenter % GRID_COLS)) +
                  Math.abs(
                    Math.floor(cellIndex / GRID_COLS) -
                      Math.floor(rippleCenter / GRID_COLS)
                  ) <=
                  1 &&
                cellIndex !== rippleCenter;
              const shake = shakeCellIndex === cellIndex;

              return (
                <Cell
                  key={cellIndex}
                  cell={cell}
                  index={cellIndex}
                  onCapture={handleCapture}
                  isHighlighted={!!isHighlighted}
                  recentlyUpdated={recentlyUpdated.has(cellIndex)}
                  rippleDim={rippleDim}
                  shake={shake}
                />
              );
            })}
          </div>
        </div>

        <div
          className="absolute bottom-3 left-3 w-[180px] h-[135px] bg-black/30 border border-white/10 rounded-md overflow-hidden pointer-events-none"
          style={{ transform: "translateZ(0)" }}
        >
          <div
            className="grid w-full h-full"
            style={{
              gridTemplateColumns,
              gridTemplateRows: `repeat(${GRID_ROWS}, 1fr)`,
            }}
          >
            {minimapCells.map((cell, idx) => {
              const bg = cell.owner ? cell.color : "#1a1a2e";
              return (
                <div
                  key={cell.index ?? idx}
                  style={{ background: bg }}
                  className="border border-white/0"
                />
              );
            })}
          </div>
        </div>

        {!cells || cells.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center text-white/60">
            Loading grid...
          </div>
        ) : null}
      </div>
    </section>
  );
}

