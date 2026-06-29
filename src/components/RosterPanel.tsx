import { Team } from "../lib/types";
import { clockLabel } from "../lib/geometry";
import { SPEC_BY_ID, iconUrl } from "../data/specialists";

interface Props {
  team: Team;
  onRename: (name: string) => void;
  onSlotClick: (index: number) => void;
  onClearSlot: (index: number) => void;
  onCopyList: () => void;
  onShare: () => void;
  onReset: () => void;
}

export default function RosterPanel({
  team,
  onRename,
  onSlotClick,
  onClearSlot,
  onCopyList,
  onShare,
  onReset,
}: Props) {
  const filled = team.slots.filter((s) => s.specId || s.pseudo).length;

  return (
    <aside className="panel">
      <h2>
        Équipe <span className="count">{filled} / 12</span>
      </h2>
      <input
        className="team-name"
        value={team.name}
        onChange={(e) => onRename(e.target.value)}
        placeholder="Nom de l'équipe"
      />
      <ul className="roster">
        {team.slots.map((p, i) => {
          const spec = p.specId ? SPEC_BY_ID.get(p.specId) : undefined;
          const filled = !!(p.specId || p.pseudo);
          return (
            <li key={i} onClick={() => onSlotClick(i)}>
              <span className="rnum">{clockLabel(i)}</span>
              <span className={`rav ${filled ? "" : "empty"}`}>
                {spec ? <img src={iconUrl(spec.icon)} alt={spec.name} /> : "+"}
              </span>
              <span className="rinfo">
                {filled ? (
                  <>
                    <div className="rname">{p.pseudo || spec?.name || ""}</div>
                    <div className="rspec">{spec?.name ?? ""}</div>
                  </>
                ) : (
                  <span className="rempty">Position libre</span>
                )}
              </span>
              {filled && (
                <button
                  className="rclear"
                  title="Vider"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClearSlot(i);
                  }}
                >
                  ✕
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div className="pfoot">
        <button className="btn ghost" onClick={onCopyList}>
          Copier la liste
        </button>
        <button className="btn ghost" onClick={onShare}>
          Partager
        </button>
        <button className="btn danger" onClick={onReset}>
          Tout vider
        </button>
      </div>
    </aside>
  );
}
