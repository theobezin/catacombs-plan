# Catacombes — Placement d'équipe

Outil pour placer les 12 joueurs d'une équipe de Catacombes (NosTale) sur la carte,
avec leur spécialiste, et partager la composition par lien.

## Démarrer en local

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Déployer sur Vercel

1. Pousse ce dossier sur un repo GitHub.
2. Sur [vercel.com](https://vercel.com), "Add New… → Project", importe le repo.
3. Vercel détecte Vite automatiquement (`npm run build`, dossier `dist`). Déploie.

## Fonctionnalités

- **Placement** : clique une case pour assigner un pseudo + un spécialiste (recherche, filtre par classe).
- **Repositionnement fin** : glisse un jeton sur la carte pour l'ajuster précisément ; un clic simple (sans glisser) rouvre l'éditeur.
- **Partage d'équipe** : le bouton « Partager » copie un lien contenant toute la composition (encodée dans l'URL, après `#t=`). Quiconque ouvre ce lien voit l'équipe et peut l'adopter.
- **Sauvegarde locale** : l'équipe en cours est automatiquement sauvegardée dans le navigateur (`localStorage`).
- **Export PNG** : génère une image de la carte avec les jetons, téléchargeable.
- **Copier la liste** : copie un récapitulatif texte (case horaire → pseudo).

## Mettre à jour la liste des spécialistes

Les icônes "avatar" (portrait rond) ne correspondent PAS aux icônes "carte" affichées
par défaut sur nosapki.com. Pour ajouter un nouveau spécialiste ou vérifier les IDs :

```bash
npm run scrape
```

Ça interroge nosapki.com (accessible depuis ta machine, pas depuis cet environnement)
et écrit `src/data/specialists.generated.json`. Reporte ensuite les nouvelles entrées
dans `src/data/specialists.ts`.

## Structure

```
src/
  data/specialists.ts   liste des spécialistes (id carte, classe, icône avatar)
  lib/
    types.ts             modèle de données (Team, Placement)
    geometry.ts           position des 12 cases sur la carte (horloge)
    share.ts              encodage/décodage du lien de partage
    storage.ts             sauvegarde locale (localStorage)
    exportImage.ts        export PNG via canvas
  components/
    CataMap.tsx           carte interactive + drag de repositionnement
    PickerModal.tsx        sélecteur de spécialiste
    RosterPanel.tsx        panneau latéral (liste de l'équipe)
    Toast.tsx
  App.tsx
scripts/
  scrape-specialists.mjs  régénère la table des icônes avatar
```
