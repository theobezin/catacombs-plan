import { useRef, useState } from "react";
import { Team } from "../lib/types";
import { slotPos, clockLabel } from "../lib/geometry";
import { SPEC_BY_ID, iconUrl } from "../data/specialists";

interface Props {
  team: Team;
  showGuides: boolean;
  showNumbers: boolean;
  onSlotClick: (index: number) => void;
  onMove: (index: number, dx: number, dy: number) => void;
}

interface DragState {
  index: number;
  startX: number;
  startY: number;
  baseDx: number;
  baseDy: number;
  moved: boolean;
}

const DRAG_THRESHOLD = 4; // px

export default function CataMap({
  team,
  showGuides,
  showNumbers,
  onSlotClick,
  onMove,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState | null>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  function onPointerDown(e: React.PointerEvent, index: number) {
    const p = team.slots[index];
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = {
      index,
      startX: e.clientX,
      startY: e.clientY,
      baseDx: p.dx,
      baseDy: p.dy,
      moved: false,
    };
    setActiveIdx(index);
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    const wrap = wrapRef.current;
    if (!d || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const ddx = e.clientX - d.startX;
    const ddy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(ddx, ddy) < DRAG_THRESHOLD) return;
    d.moved = true;
    onMove(d.index, d.baseDx + ddx / rect.width, d.baseDy + ddy / rect.height);
  }

  function onPointerUp(e: React.PointerEvent, index: number) {
    const d = drag.current;
    drag.current = null;
    setActiveIdx(null);
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    if (d && !d.moved) onSlotClick(index);
  }

  return (
    <div className="map-wrap" ref={wrapRef}>
      <img className="map-img" src="./map.webp" alt="Carte des Catacombes" />

      {showGuides && (
        <svg className="guides" viewBox="0 0 100 100" preserveAspectRatio="none">
          {team.slots.map((p, i) => {
            const pos = slotPos(i, p.dx, p.dy);
            return (
              <line
                key={i}
                x1={50.3}
                y1={48.5}
                x2={pos.x * 100}
                y2={pos.y * 100}
                className="guide-line"
              />
            );
          })}
        </svg>
      )}

      {team.slots.map((p, i) => {
        const pos = slotPos(i, p.dx, p.dy);
        const spec = p.specId ? SPEC_BY_ID.get(p.specId) : undefined;
        const filled = !!(p.specId || p.pseudo);
        return (
          <div
            key={i}
            className={`token ${filled ? "filled" : "empty"} ${
              activeIdx === i ? "dragging" : ""
            }`}
            style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
            onPointerDown={(e) => onPointerDown(e, i)}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => onPointerUp(e, i)}
            title={
              filled
                ? `Case ${clockLabel(i)} — glisser pour déplacer, cliquer pour modifier`
                : `Case ${clockLabel(i)} — cliquer pour assigner`
            }
          >
            <div className="token-disc">
              {spec ? (
                <img src={iconUrl(spec.icon)} alt={spec.name} draggable={false} />
              ) : filled ? (
                <span className="token-letter">{p.pseudo[0]?.toUpperCase()}</span>
              ) : (
                <span className="token-plus">+</span>
              )}
            </div>
            {showNumbers && <span className="token-num">{clockLabel(i)}</span>}
            {p.pseudo && <span className="token-pseudo">{p.pseudo}</span>}
          </div>
        );
      })}
    </div>
  );
}
