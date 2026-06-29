import { Team } from "./types";
import { slotPos, clockLabel, MAP_W, MAP_H } from "./geometry";
import { SPEC_BY_ID, iconUrlCors } from "../data/specialists";

function loadImg(src: string, crossOrigin = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function exportTeamPng(team: Team): Promise<void> {
  const scale = 2; // rendu net
  const W = MAP_W * scale;
  const H = MAP_H * scale;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const map = await loadImg("./map.webp");
  ctx.drawImage(map, 0, 0, W, H);

  const R = 40 * scale; // rayon du jeton

  for (let i = 0; i < team.slots.length; i++) {
    const p = team.slots[i];
    if (!p.specId && !p.pseudo) continue;
    const pos = slotPos(i, p.dx, p.dy);
    const cx = pos.x * W;
    const cy = pos.y * H;

    // halo
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R + 4 * scale, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(8,6,12,0.65)";
    ctx.fill();

    // avatar
    const spec = p.specId ? SPEC_BY_ID.get(p.specId) : undefined;
    if (spec) {
      try {
        const av = await loadImg(iconUrlCors(spec.icon), true);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(av, cx - R, cy - R, R * 2, R * 2);
        ctx.restore();
      } catch {
        drawLetter(ctx, cx, cy, R, spec.name[0] ?? "?");
      }
    } else {
      drawLetter(ctx, cx, cy, R, "?");
    }

    // anneau bronze
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.lineWidth = 3 * scale;
    ctx.strokeStyle = "#c9a24b";
    ctx.stroke();

    // numéro de cadran
    const badge = R * 0.5;
    ctx.beginPath();
    ctx.arc(cx + R * 0.78, cy - R * 0.78, badge, 0, Math.PI * 2);
    ctx.fillStyle = "#0d0b12";
    ctx.fill();
    ctx.lineWidth = 2 * scale;
    ctx.strokeStyle = "#c9a24b";
    ctx.stroke();
    ctx.fillStyle = "#e8e2d4";
    ctx.font = `700 ${badge * 1.1}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(clockLabel(i)), cx + R * 0.78, cy - R * 0.74);

    // pseudo
    if (p.pseudo) {
      ctx.font = `600 ${15 * scale}px Inter, sans-serif`;
      const tw = ctx.measureText(p.pseudo).width;
      const padX = 8 * scale;
      const bw = tw + padX * 2;
      const bh = 24 * scale;
      const by = cy + R + 6 * scale;
      roundRect(ctx, cx - bw / 2, by, bw, bh, 6 * scale);
      ctx.fillStyle = "rgba(13,11,18,0.88)";
      ctx.fill();
      ctx.lineWidth = 1 * scale;
      ctx.strokeStyle = "rgba(201,162,75,0.55)";
      ctx.stroke();
      ctx.fillStyle = "#e8e2d4";
      ctx.textBaseline = "middle";
      ctx.fillText(p.pseudo, cx, by + bh / 2 + 1 * scale);
    }
    ctx.restore();
  }

  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = `catacombes-${team.name.replace(/[^\w-]+/g, "_") || "equipe"}.png`;
  a.click();
}

function drawLetter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  letter: string
) {
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = "#241f31";
  ctx.fill();
  ctx.fillStyle = "#c9a24b";
  ctx.font = `700 ${R}px Cinzel, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter.toUpperCase(), cx, cy + 2);
}
