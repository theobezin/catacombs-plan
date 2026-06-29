export interface Placement {
  /** id du spécialiste (null = case vide) */
  specId: number | null;
  /** pseudo du joueur */
  pseudo: string;
  /**
   * Décalage manuel par rapport à la position d'horloge par défaut,
   * en fraction de la largeur de la carte (drag de repositionnement fin).
   */
  dx: number;
  dy: number;
}

export interface Team {
  name: string;
  /** 12 cases, indexées dans le sens horaire à partir du haut (12h) */
  slots: Placement[];
}

export const SLOT_COUNT = 12;

export function emptyPlacement(): Placement {
  return { specId: null, pseudo: "", dx: 0, dy: 0 };
}

export function emptyTeam(name = "Nouvelle équipe"): Team {
  return {
    name,
    slots: Array.from({ length: SLOT_COUNT }, emptyPlacement),
  };
}
