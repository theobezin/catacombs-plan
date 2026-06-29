import { SLOT_COUNT } from "./types";

// Dimensions natives de la carte (public/map.webp).
export const MAP_W = 846;
export const MAP_H = 993;
export const MAP_AR = MAP_W / MAP_H; // ~0.852

// Centre du boss (plateforme centrale) et rayon de l'anneau,
// exprimés en fraction de la carte. Calibrés sur la map des Catacombes.
export const CENTER = { x: 0.503, y: 0.485 };
export const RING = 0.275; // fraction de la largeur

/** Position d'horloge par défaut d'une case (0 = 12h, sens horaire), en fraction [0..1]. */
export function baseSlotPos(index: number): { x: number; y: number } {
  const theta = (index / SLOT_COUNT) * Math.PI * 2; // 0 en haut
  return {
    x: CENTER.x + Math.sin(theta) * RING,
    y: CENTER.y - Math.cos(theta) * RING * MAP_AR,
  };
}

/** Position finale = position d'horloge + décalage manuel. */
export function slotPos(index: number, dx: number, dy: number) {
  const b = baseSlotPos(index);
  return { x: b.x + dx, y: b.y + dy };
}

/** Numéro affiché type cadran (12 en haut, puis sens horaire). */
export function clockLabel(index: number): number {
  return index === 0 ? 12 : index;
}
