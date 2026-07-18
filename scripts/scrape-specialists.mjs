#!/usr/bin/env node
/**
 * Régénère la correspondance spécialiste -> icône avatar depuis nosapki.com.
 *
 * Pourquoi : l'icône "carte" (og:image, bas de page) n'est PAS le portrait
 * affiché en jeu. Le vrai portrait est la PREMIÈRE image /images/icons/XXXXX.png
 * qui apparaît juste après le titre <h1> "Carte de spécialiste...".
 *
 * Usage :
 *   node scripts/scrape-specialists.mjs
 *   node scripts/scrape-specialists.mjs --ids 901,902,4500
 *
 * Écrit le résultat dans src/data/specialists.generated.json (à fusionner
 * manuellement dans src/data/specialists.ts si les IDs ont changé).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Liste des cartes de spécialistes "de combat" utilisées en pratique pour les
// Catacombes. Ajoute ici tout nouvel ID de carte sorti par Gameforge.
const DEFAULT_IDS = [
  901, 902, 909, 910, 4500, 4497, 4493, 4489, 4581, 8521, 8712, 8889, // épée
  903, 904, 911, 912, 4501, 4498, 4492, 4488, 4582, 8522, 8713, 8890, // arc
  905, 906, 913, 914, 4502, 4499, 4491, 4487, 4583, 8523, 8714, 8891, // mage
  4486, 4485, 4437, 4532, 4580, 8524, 8715, 8892,// ma
  900, 907, 908, // autre (gratuits)
];

function parseArgs() {
  const arg = process.argv.find((a) => a.startsWith("--ids="));
  if (!arg) return DEFAULT_IDS;
  return arg
    .slice("--ids=".length)
    .split(",")
    .map((s) => Number(s.trim()))
    .filter(Boolean);
}

async function fetchAvatarId(cardId) {
  const url = `https://nosapki.com/fr/items/specialist/${cardId}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; cata-placement-scraper)" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} pour ${url}`);
  const html = await res.text();

  // 1) trouve le titre <h1>
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (!h1Match) throw new Error(`Pas de <h1> trouvé pour la carte ${cardId}`);
  const afterH1 = html.slice(h1Match.index + h1Match[0].length);

  // 2) première image /images/icons/XXXXX.png après le <h1> = l'avatar
  const imgMatch = afterH1.match(/\/images\/icons\/(\d+)\.png/);
  if (!imgMatch) throw new Error(`Pas d'icône avatar trouvée pour la carte ${cardId}`);

  // 3) le nom lisible, depuis le <h1>
  const name = h1Match[1]
    .replace(/<[^>]+>/g, "")
    .replace(/^Carte de spécialiste (du |de l['’]|de la |d['’]|des )?/i, "")
    .trim();

  return { id: cardId, icon: Number(imgMatch[1]), name };
}

async function main() {
  const ids = parseArgs();
  const results = [];
  for (const id of ids) {
    try {
      const r = await fetchAvatarId(id);
      console.log(`${id}\t${r.icon}\t${r.name}`);
      results.push(r);
    } catch (err) {
      console.error(`✗ ${id}: ${err.message}`);
    }
    // petite pause pour rester courtois envers nosapki.com
    await new Promise((res) => setTimeout(res, 250));
  }

  const outPath = path.join(__dirname, "..", "src", "data", "specialists.generated.json");
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`\n${results.length} entrées écrites dans ${outPath}`);
}

main();
