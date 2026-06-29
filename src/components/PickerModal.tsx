import { useEffect, useMemo, useRef, useState } from "react";
import {
  SPECIALISTS,
  CLASS_LABELS,
  CLASS_ORDER,
  SpecClass,
  iconUrl,
  SPEC_BY_ID,
} from "../data/specialists";
import { clockLabel } from "../lib/geometry";

type Tab = "tous" | SpecClass;

interface Props {
  slotIndex: number;
  specId: number | null;
  pseudo: string;
  onAssign: (specId: number | null, pseudo: string) => void;
  onClear: () => void;
  onClose: () => void;
}

export default function PickerModal({
  slotIndex,
  specId,
  pseudo,
  onAssign,
  onClear,
  onClose,
}: Props) {
  const [tab, setTab] = useState<Tab>("tous");
  const [q, setQ] = useState("");
  const [pendingSpec, setPendingSpec] = useState<number | null>(specId);
  const [pendingPseudo, setPendingPseudo] = useState(pseudo);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return SPECIALISTS.filter((s) => {
      if (tab !== "tous" && s.cls !== tab) return false;
      if (needle && !s.name.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [tab, q]);

  function confirm() {
    onAssign(pendingSpec, pendingPseudo.trim());
  }

  const chosen = pendingSpec ? SPEC_BY_ID.get(pendingSpec) : undefined;

  return (
    <div className="overlay" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-label={`Case ${clockLabel(slotIndex)}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="modal-head">
          <span className="eyebrow">Case {clockLabel(slotIndex)}</span>
          <h2>Assigner un spécialiste</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Fermer">
            ✕
          </button>
        </header>

        <div className="field">
          <label htmlFor="pseudo">Pseudo du joueur</label>
          <input
            id="pseudo"
            ref={searchRef}
            className="text-in"
            value={pendingPseudo}
            placeholder="ex. Buzz"
            onChange={(e) => setPendingPseudo(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && confirm()}
          />
        </div>

        <input
          className="text-in search"
          value={q}
          placeholder="Rechercher un spécialiste…"
          onChange={(e) => setQ(e.target.value)}
        />

        <div className="tabs" role="tablist">
          {(["tous", ...CLASS_ORDER] as Tab[]).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              className={`tab ${tab === t ? "is-active" : ""}`}
              onClick={() => setTab(t)}
            >
              {t === "tous" ? "Tous" : CLASS_LABELS[t]}
            </button>
          ))}
        </div>

        <div className="spec-grid">
          {list.map((s) => (
            <button
              key={s.id}
              className={`spec-cell ${pendingSpec === s.id ? "is-chosen" : ""}`}
              title={`${s.name} · ${CLASS_LABELS[s.cls]}`}
              onClick={() => setPendingSpec(s.id)}
              onDoubleClick={() => onAssign(s.id, pendingPseudo.trim())}
            >
              <img src={iconUrl(s.icon)} alt={s.name} loading="lazy" />
              <span>{s.name}</span>
            </button>
          ))}
          {list.length === 0 && (
            <p className="empty">Aucun spécialiste ne correspond.</p>
          )}
        </div>

        <footer className="modal-foot">
          <div className="chosen">
            {chosen ? (
              <>
                <img src={iconUrl(chosen.icon)} alt="" />
                <span>{chosen.name}</span>
              </>
            ) : (
              <span className="muted">Aucun spécialiste sélectionné</span>
            )}
          </div>
          <div className="foot-actions">
            <button className="btn ghost danger" onClick={onClear}>
              Vider la case
            </button>
            <button className="btn primary" onClick={confirm}>
              Valider
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
