// 結果カード（1080×1350 PNG）を canvas で描いて保存する。
import { STEM_INFO, ELEMENT_INFO, GENDER_LABEL, VARIANT_LABEL } from "./data.js";

export const CARD_W = 1080;
export const CARD_H = 1350;

const SERIF = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif CJK JP","Noto Serif CJK KR",serif';
const SANS = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Noto Sans CJK JP","Noto Sans CJK KR",sans-serif';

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

function wrapText(ctx, text, maxWidth) {
  const lines = [];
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

/**
 * 妖精カードを描く。フォント読み込み後に呼ぶこと。
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function makeResultCard({ imageUrl, dayStem, lackElement, gender, variant }) {
  const stem = STEM_INFO[dayStem];
  const el = ELEMENT_INFO[lackElement];
  const name = `${stem.nameCall}の${el.namePart}`;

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

  // 背景: 3:4 の妖精画像を 4:5 に cover で敷く（少し上寄り）
  const scale = Math.max(CARD_W / img.width, CARD_H / img.height);
  const sw = CARD_W / scale;
  const sh = CARD_H / scale;
  const sx = (img.width - sw) / 2;
  const sy = Math.max(0, Math.min(img.height - sh, (img.height - sh) * 0.42));
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, CARD_W, CARD_H);

  // 上のグラデーション（ロゴ用）
  const topGrad = ctx.createLinearGradient(0, 0, 0, 170);
  topGrad.addColorStop(0, "rgba(15,34,71,0.58)");
  topGrad.addColorStop(1, "rgba(15,34,71,0)");
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, CARD_W, 170);

  // 下のグラデーション（文字用）
  const bottomGrad = ctx.createLinearGradient(0, 720, 0, CARD_H);
  bottomGrad.addColorStop(0, "rgba(15,34,71,0)");
  bottomGrad.addColorStop(0.45, "rgba(15,34,71,0.58)");
  bottomGrad.addColorStop(1, "rgba(15,34,71,0.95)");
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, 720, CARD_W, CARD_H - 720);

  // 金の額縁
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
  ctx.font = `600 36px ${SERIF}`;
  ctx.fillText("運命の妖精たち", 68, 96);
  ctx.restore();

  // 右上: 無料・登録不要 のピル
  ctx.font = `600 26px ${SANS}`;
  const badgeText = "無料・登録不要";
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

  // 下段テキスト
  const cx = CARD_W / 2;
  ctx.textAlign = "center";

  ctx.fillStyle = "#ffdc9a";
  ctx.font = `600 36px ${SANS}`;
  ctx.fillText(`${GENDER_LABEL[gender]} ・ ${VARIANT_LABEL[variant]}`, cx, 940);

  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(0,0,0,0.4)";
  ctx.shadowBlur = 16;
  fitFont(ctx, name, SERIF, 700, 98, 920);
  ctx.fillText(name, cx, 1038);
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#e6eef8";
  fitFont(ctx, stem.title, SANS, 500, 40, 900);
  ctx.fillText(stem.title, cx, 1096);

  ctx.fillStyle = "rgba(201,167,102,0.92)";
  ctx.fillRect(cx - 60, 1126, 120, 2);

  ctx.fillStyle = "rgba(230,238,248,0.92)";
  const meta = `日干 ${dayStem}（${stem.kana}）・${stem.symbol}　／　足りない五行 ${lackElement}・${el.prop}の小物`;
  fitFont(ctx, meta, SANS, 500, 30, 940);
  ctx.fillText(meta, cx, 1174);

  ctx.fillStyle = "#ffffff";
  ctx.font = `500 38px ${SERIF}`;
  const quote = `「${stem.oneLine}」`;
  const lines = wrapText(ctx, quote, 900).slice(0, 2);
  const lineH = 46;
  const startY = lines.length === 1 ? 1240 : 1228;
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
