// 多言語版の結果カード（1080×1350 PNG）。日本語版 card.js と同じ構図で、文字だけ言語データを使う。
import { fmt } from "./i18n-common.js";

export const CARD_W = 1080;
export const CARD_H = 1350;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitFont(ctx, text, family, weight, maxSize, maxWidth) {
  let size = maxSize;
  ctx.font = `${weight} ${size}px ${family}`;
  const width = ctx.measureText(text).width;
  if (width > maxWidth) {
    size = Math.max(18, Math.floor((size * maxWidth) / width));
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

/** CJK は1文字ずつ、空白を含む言語は単語単位で折り返す。 */
function wrapText(ctx, text, maxWidth) {
  const lines = [];
  if (/\s/.test(text)) {
    let line = "";
    for (const word of text.split(/\s+/)) {
      const test = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(test).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  let line = "";
  for (const ch of text) {
    const test = line + ch;
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function makeResultCardI18n(L, { imageUrl, dayStem, lackElement, gender, variant }) {
  const STEM = L.STEM_INFO[dayStem];
  const EL = L.ELEMENT_INFO[lackElement];
  const STR = L.STR;
  const SERIF = L.FONTS.serif;
  const SANS = L.FONTS.sans;
  const name = fmt(L.FAIRY_NAME_FMT, { stem: STEM.name_call, elem: EL.name_part });

  const img = await loadImage(imageUrl);
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // フォント待ちが失敗しても描画は続ける
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d");

  const scale = Math.max(CARD_W / img.width, CARD_H / img.height);
  const sw = CARD_W / scale;
  const sh = CARD_H / scale;
  const sx = (img.width - sw) / 2;
  const sy = Math.max(0, Math.min(img.height - sh, (img.height - sh) * 0.42));
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, CARD_W, CARD_H);

  const topGrad = ctx.createLinearGradient(0, 0, 0, 170);
  topGrad.addColorStop(0, "rgba(15,34,71,0.58)");
  topGrad.addColorStop(1, "rgba(15,34,71,0)");
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, CARD_W, 170);

  const bottomGrad = ctx.createLinearGradient(0, 720, 0, CARD_H);
  bottomGrad.addColorStop(0, "rgba(15,34,71,0)");
  bottomGrad.addColorStop(0.45, "rgba(15,34,71,0.58)");
  bottomGrad.addColorStop(1, "rgba(15,34,71,0.95)");
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, 720, CARD_W, CARD_H - 720);

  roundRectPath(ctx, 26, 26, CARD_W - 52, CARD_H - 52, 26);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "rgba(201,167,102,0.92)";
  ctx.stroke();

  // 左上: ブランド
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#ffffff";
  fitFont(ctx, L.SITE_NAME, SERIF, 600, 36, 560);
  ctx.fillText(L.SITE_NAME, 68, 96);
  ctx.restore();

  // 右上: 無料・登録不要 のピル
  ctx.font = `600 26px ${SANS}`;
  const badgeText = STR.card_badge;
  const bw = ctx.measureText(badgeText).width + 44;
  const bh = 50;
  const bx = CARD_W - 64 - bw;
  const by = 62;
  roundRectPath(ctx, bx, by, bw, bh, 25);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fill();
  ctx.fillStyle = "#1c3f8f";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, bx + bw / 2, by + bh / 2 + 1);
  ctx.textBaseline = "alphabetic";

  const cx = CARD_W / 2;
  ctx.textAlign = "center";

  ctx.fillStyle = "#ffdc9a";
  ctx.font = `600 34px ${SANS}`;
  ctx.fillText(`${STR["gender_" + gender]} ・ ${STR["variant_" + variant]}`, cx, 940);

  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(0,0,0,0.4)";
  ctx.shadowBlur = 16;
  fitFont(ctx, name, SERIF, 700, 92, 940);
  ctx.fillText(name, cx, 1038);
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#e6eef8";
  fitFont(ctx, STEM.title, SANS, 500, 40, 920);
  ctx.fillText(STEM.title, cx, 1096);

  ctx.fillStyle = "rgba(201,167,102,0.92)";
  ctx.fillRect(cx - 60, 1126, 120, 2);

  ctx.fillStyle = "rgba(230,238,248,0.92)";
  const meta = fmt(STR.card_meta_fmt, { stem: STEM.reading, symbol: STEM.symbol, lack: EL.reading, prop: EL.prop });
  fitFont(ctx, meta, SANS, 500, 29, 960);
  ctx.fillText(meta, cx, 1172);

  ctx.fillStyle = "#ffffff";
  ctx.font = `500 38px ${SERIF}`;
  const quote = fmt(STR.quote_fmt, { text: STEM.one_line });
  const lines = wrapText(ctx, quote, 900).slice(0, 2);
  const lineH = 46;
  const startY = lines.length === 1 ? 1244 : 1228;
  lines.forEach((line, i) => ctx.fillText(line, cx, startY + i * lineH));

  ctx.fillStyle = "rgba(255,255,255,0.68)";
  ctx.font = `600 26px ${SANS}`;
  ctx.fillText(location.host, cx, 1324);

  return canvas;
}

export function saveCanvasAsPng(canvas, filename) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      resolve(true);
    }, "image/png");
  });
}
