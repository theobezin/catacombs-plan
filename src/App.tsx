import { useEffect, useRef, useState } from "react";
import CataMap from "./components/CataMap";
import RosterPanel from "./components/RosterPanel";
import PickerModal from "./components/PickerModal";
import Toast from "./components/Toast";
import { Team, emptyPlacement, emptyTeam } from "./lib/types";
import { exportTeamPng } from "./lib/exportImage";
import { buildShareUrl, readTeamFromHash } from "./lib/share";
import { loadTeam, saveTeam, currentTeamName } from "./lib/storage";

function BrandGlyph() {
  return (
    <div className="glyph">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="#3ddc84"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="2.2" fill="#e7c66b" stroke="#e7c66b" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
      </svg>
    </div>
  );
}

export default function App() {
  const [team, setTeam] = useState<Team>(() => {
    return readTeamFromHash() ?? loadTeam(currentTeamName() ?? "") ?? emptyTeam();
  });
  const [openSlot, setOpenSlot] = useState<number | null>(null);
  const [showGuides, setShowGuides] = useState(true);
  const [showNumbers, setShowNumbers] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [sharedNotice, setSharedNotice] = useState(!!readTeamFromHash());
  const [exporting, setExporting] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  function notify(msg: string) {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }

  // Persiste localement à chaque changement (sauf juste après l'import d'un lien partagé,
  // où l'on attend que l'utilisateur confirme vouloir l'adopter comme équipe courante).
  useEffect(() => {
    if (sharedNotice) return;
    saveTeam(team);
  }, [team, sharedNotice]);

  function updateSlot(index: number, patch: Partial<Team["slots"][number]>) {
    setTeam((t) => {
      const slots = t.slots.slice();
      slots[index] = { ...slots[index], ...patch };
      return { ...t, slots };
    });
  }

  function handleAssign(specId: number | null, pseudo: string) {
    if (openSlot === null) return;
    updateSlot(openSlot, { specId, pseudo });
    setOpenSlot(null);
  }

  function handleClear(index: number) {
    setTeam((t) => {
      const slots = t.slots.slice();
      slots[index] = emptyPlacement();
      return { ...t, slots };
    });
  }

  function handleMove(index: number, dx: number, dy: number) {
    updateSlot(index, { dx, dy });
  }

  function handleCopyList() {
    const lines = team.slots.map((p, i) => {
      const label = i === 0 ? 12 : i;
      const text = p.specId || p.pseudo ? `${p.pseudo || "(sans pseudo)"}` : "—";
      return `${String(label).padStart(2, " ")}h — ${text}`;
    });
    const txt = `${team.name}\n${lines.join("\n")}`;
    navigator.clipboard
      ?.writeText(txt)
      .then(() => notify("Liste copiée"))
      .catch(() => notify("Copie impossible"));
  }

  function handleShare() {
    const url = buildShareUrl(team);
    navigator.clipboard
      ?.writeText(url)
      .then(() => notify("Lien de partage copié"))
      .catch(() => notify(url));
  }

  function handleReset() {
    if (!confirm("Vider les 12 positions ?")) return;
    setTeam((t) => ({ ...t, slots: emptyTeam().slots }));
  }

  async function handleExport() {
    setExporting(true);
    try {
      await exportTeamPng(team);
    } catch {
      notify("Export impossible — vérifie ta connexion.");
    } finally {
      setExporting(false);
    }
  }

  function adoptSharedTeam() {
    setSharedNotice(false);
    saveTeam(team);
    history.replaceState(null, "", location.pathname);
    notify(`Équipe « ${team.name} » importée`);
  }

  const openPlacement = openSlot !== null ? team.slots[openSlot] : null;

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <BrandGlyph />
          <div>
            <h1>Placement Catacombes</h1>
          </div>
        </div>
        <button className="btn primary" onClick={handleExport} disabled={exporting}>
          {exporting ? "Export…" : "Export PNG"}
        </button>
      </header>

      {sharedNotice && (
        <div className="share-banner">
          Tu consultes l'équipe partagée <strong>{team.name}</strong>.
          <button className="btn" onClick={adoptSharedTeam}>
            Adopter cette équipe
          </button>
        </div>
      )}

      <div className="layout">
        <div>
          <CataMap
            team={team}
            showGuides={showGuides}
            showNumbers={showNumbers}
            onSlotClick={setOpenSlot}
            onMove={handleMove}
          />
          <div className="map-controls">
            <label className="switch">
              <input
                type="checkbox"
                checked={showGuides}
                onChange={(e) => setShowGuides(e.target.checked)}
              />
              <span className="track"></span>
              Lignes d'horloge
            </label>
            <label className="switch">
              <input
                type="checkbox"
                checked={showNumbers}
                onChange={(e) => setShowNumbers(e.target.checked)}
              />
              <span className="track"></span>
              Numéros
            </label>
            <span className="map-hint">
              Clique pour assigner · glisse un jeton pour l'ajuster finement
            </span>
          </div>
        </div>

        <RosterPanel
          team={team}
          onRename={(name) => setTeam((t) => ({ ...t, name }))}
          onSlotClick={setOpenSlot}
          onClearSlot={handleClear}
          onCopyList={handleCopyList}
          onShare={handleShare}
          onReset={handleReset}
        />
      </div>

      {openSlot !== null && openPlacement && (
        <PickerModal
          slotIndex={openSlot}
          specId={openPlacement.specId}
          pseudo={openPlacement.pseudo}
          onAssign={handleAssign}
          onClear={() => handleClear(openSlot)}
          onClose={() => setOpenSlot(null)}
        />
      )}

      <Toast message={toast} />
    </div>
  );
}
