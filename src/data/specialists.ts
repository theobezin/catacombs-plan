// Données spécialistes NosTale.
// `id`     = identifiant de la carte (page nosapki: /fr/items/specialist/<id>)
// `icon`   = identifiant de l'icône AVATAR (portrait rond, balise <img class="avatar">),
//            servie sur https://nosapki.com/images/icons/<icon>.png
// Régénérable via `npm run scrape` (voir scripts/scrape-specialists.mjs).

export type SpecClass = "epee" | "arc" | "mage" | "ma" | "autre";

export interface Specialist {
  id: number;
  name: string;
  cls: SpecClass;
  icon: number;
}

export const CLASS_LABELS: Record<SpecClass, string> = {
  epee: "Épéiste",
  arc: "Archer",
  mage: "Mage",
  ma: "Expert MA",
  autre: "Autre",
};

export const CLASS_ORDER: SpecClass[] = ["epee", "arc", "mage", "ma", "autre"];

export const SPECIALISTS: Specialist[] = [
  // ── Épéiste ───────────────────────────────────────────────
  { id: 901, name: "Guerrier", cls: "epee", icon: 32502 },
  { id: 902, name: "Ninja", cls: "epee", icon: 32504 },
  { id: 909, name: "Croisé", cls: "epee", icon: 32518 },
  { id: 910, name: "Berserk", cls: "epee", icon: 32520 },
  { id: 4500, name: "Gladiateur", cls: "epee", icon: 32532 },
  { id: 4497, name: "Moine pugnace", cls: "epee", icon: 32538 },
  { id: 4493, name: "Mortifère", cls: "epee", icon: 32544 },
  { id: 4489, name: "Renégat", cls: "epee", icon: 32550 },
  { id: 4581, name: "Hacheur", cls: "epee", icon: 32576 },
  { id: 8521, name: "Chevalier dragon", cls: "epee", icon: 32588 },
  { id: 8712, name: "Broyeur de pierre", cls: "epee", icon: 32600 },
  { id: 8889, name: "Achille", cls: "epee", icon: 32608 },

  // ── Archer ────────────────────────────────────────────────
  { id: 903, name: "Ranger", cls: "arc", icon: 32506 },
  { id: 904, name: "Assassin", cls: "arc", icon: 32508 },
  { id: 911, name: "Destructeur", cls: "arc", icon: 32522 },
  { id: 912, name: "Garde-chasse", cls: "arc", icon: 32524 },
  { id: 4501, name: "Canonnier de feu", cls: "arc", icon: 32534 },
  { id: 4498, name: "Éclaireur", cls: "arc", icon: 32540 },
  { id: 4492, name: "Chasseur de démons", cls: "arc", icon: 32546 },
  { id: 4488, name: "Ange vengeur", cls: "arc", icon: 32552 },
  { id: 4582, name: "Traqueur solaire", cls: "arc", icon: 32578 },
  { id: 8522, name: "Grenadier", cls: "arc", icon: 32590 },
  { id: 8713, name: "Chasseur nébuleux", cls: "arc", icon: 32602 },
  { id: 8890, name: "Amiral Yi", cls: "arc", icon: 32610 },

  // ── Mage ──────────────────────────────────────────────────
  { id: 905, name: "Mage du feu", cls: "mage", icon: 32510 },
  { id: 906, name: "Mage sacré", cls: "mage", icon: 32512 },
  { id: 913, name: "Mage de glace", cls: "mage", icon: 32526 },
  { id: 914, name: "Mage ténébreux", cls: "mage", icon: 32528 },
  { id: 4502, name: "Volcanor", cls: "mage", icon: 32536 },
  { id: 4499, name: "Sa Majesté des marées", cls: "mage", icon: 32542 },
  { id: 4491, name: "Devin", cls: "mage", icon: 32548 },
  { id: 4487, name: "Archimage", cls: "mage", icon: 32554 },
  { id: 4583, name: "Prêtre vaudou", cls: "mage", icon: 32580 },
  { id: 8523, name: "Gravitas", cls: "mage", icon: 32592 },
  { id: 8714, name: "Tempête de feu", cls: "mage", icon: 32604 },
  { id: 8891, name: "Merlin", cls: "mage", icon: 32612 },

  // ── Expert en arts martiaux ───────────────────────────────
  { id: 4486, name: "Drakenfer", cls: "ma", icon: 32556 },
  { id: 4485, name: "Arts mystiques", cls: "ma", icon: 32560 },
  { id: 4437, name: "Maître loup", cls: "ma", icon: 32564 },
  { id: 4532, name: "Guerrier-démon", cls: "ma", icon: 32566 },
  { id: 4580, name: "Druide ardent", cls: "ma", icon: 32582 },
  { id: 8524, name: "Hydraupoing", cls: "ma", icon: 32594 },
  { id: 8715, name: "Foudroyeur", cls: "ma", icon: 32606 },
  { id: 8892, name: "Thor", cls: "ma", icon: 32614 },

  // ── Autres (gratuits, occasionnels) ───────────────────────
  { id: 900, name: "Pyjama", cls: "autre", icon: 32500 },
  { id: 907, name: "Poule", cls: "autre", icon: 32514 },
  { id: 908, name: "Jajamaru", cls: "autre", icon: 32516 },
];

export const SPEC_BY_ID: Map<number, Specialist> = new Map(
  SPECIALISTS.map((s) => [s.id, s])
);

export function iconUrl(icon: number): string {
  return `https://nosapki.com/images/icons/${icon}.png`;
}

// URL CORS-safe (proxy weserv) pour l'export canvas, qui exige des en-têtes CORS.
export function iconUrlCors(icon: number): string {
  return `https://images.weserv.nl/?url=nosapki.com/images/icons/${icon}.png`;
}
