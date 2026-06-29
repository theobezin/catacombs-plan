import { Team, Placement, emptyPlacement, SLOT_COUNT } from "./types";

// Encode une équipe dans un format compact, puis en base64-url placé dans le hash.
// Schéma compact: { n: nom, s: [[specId|0, pseudo, dx, dy], ...] }
// dx/dy arrondis à 1e-4 pour rester courts.

type CompactSlot = [number, string, number, number];
interface Compact {
  n: string;
  s: CompactSlot[];
}

function toBase64Url(str: string): string {
  const b64 = btoa(unescape(encodeURIComponent(str)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
  return decodeURIComponent(escape(atob(b64 + pad)));
}

const r4 = (n: number) => Math.round(n * 1e4) / 1e4;

export function encodeTeam(team: Team): string {
  const compact: Compact = {
    n: team.name,
    s: team.slots.map(
      (p): CompactSlot => [p.specId ?? 0, p.pseudo, r4(p.dx), r4(p.dy)]
    ),
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeTeam(token: string): Team | null {
  try {
    const obj = JSON.parse(fromBase64Url(token)) as Compact;
    if (!obj || !Array.isArray(obj.s)) return null;
    const slots: Placement[] = Array.from({ length: SLOT_COUNT }, (_, i) => {
      const raw = obj.s[i];
      if (!raw) return emptyPlacement();
      const [specId, pseudo, dx, dy] = raw;
      return {
        specId: specId ? Number(specId) : null,
        pseudo: typeof pseudo === "string" ? pseudo : "",
        dx: Number(dx) || 0,
        dy: Number(dy) || 0,
      };
    });
    return { name: typeof obj.n === "string" ? obj.n : "Équipe partagée", slots };
  } catch {
    return null;
  }
}

/** Construit l'URL de partage complète (basée sur l'emplacement courant). */
export function buildShareUrl(team: Team): string {
  const base = `${location.origin}${location.pathname}`;
  return `${base}#t=${encodeTeam(team)}`;
}

/** Lit une équipe depuis le hash de l'URL, si présente. */
export function readTeamFromHash(): Team | null {
  const m = location.hash.match(/[#&]t=([^&]+)/);
  if (!m) return null;
  return decodeTeam(m[1]);
}
