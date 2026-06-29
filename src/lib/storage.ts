import { Team } from "./types";

const KEY = "cata:teams:v1";

interface Store {
  teams: Record<string, Team>; // nom -> équipe
  current: string | null;
}

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Store;
  } catch {
    /* ignore */
  }
  return { teams: {}, current: null };
}

function write(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* quota / mode privé : on ignore silencieusement */
  }
}

export function listTeams(): string[] {
  return Object.keys(read().teams).sort((a, b) => a.localeCompare(b, "fr"));
}

export function saveTeam(team: Team) {
  const s = read();
  s.teams[team.name] = team;
  s.current = team.name;
  write(s);
}

export function loadTeam(name: string): Team | null {
  return read().teams[name] ?? null;
}

export function deleteTeam(name: string) {
  const s = read();
  delete s.teams[name];
  if (s.current === name) s.current = null;
  write(s);
}

export function currentTeamName(): string | null {
  return read().current;
}

export function setCurrent(name: string | null) {
  const s = read();
  s.current = name;
  write(s);
}
