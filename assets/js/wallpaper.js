// 無料スマホ壁紙（2026-12-31 追加 / 同日 無料サンプル2種へ縮小）。
// - 無料で保存できるのは甲（gap・gapmok）と壬（im・imsu）の2種だけ。
// - 結果画面の壁紙カード（#wallpaper-card）を、診断された日干に合わせて切り替える。
//   ・無料サンプル（甲・壬）: プレビュー・保存ボタン（download）を表示。
//   ・それ以外の8種: 保存UI（プレビュー・保存ボタン・注記・ラベル）を隠し、
//     BOOTH 14種フルセット（¥400）への案内（#wp-promo-box）だけを出す。
// - [data-wp-preview] のボタン（結果カード・妖精図鑑の壁紙ギャラリー）で拡大プレビューの
//   モーダルを開く。モーダルには保存（download）ボタンも置く。
// 日本語トップ（app.js）・多言語トップ（i18n-app.js）・妖精図鑑（/fairies/ と /{lang}/fairies/）で使う。

// 十干コード（STEM_INFO.code） → assets/wallpapers/{file}.webp
// 無料で配信するのは SAMPLES の2種だけ（甲=gapmok / 壬=imsu）。
export const WALLPAPER_SAMPLE_BY_CODE = {
  gap: "gapmok",
  im: "imsu",
};

export function isSampleWallpaper(code) {
  return Object.prototype.hasOwnProperty.call(WALLPAPER_SAMPLE_BY_CODE, code);
}

const BASE_PATH = new URL("../../", import.meta.url).pathname.replace(/\/+$/, "");

export function wpPath(path) {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

export function fmtTemplate(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

function setHidden(el, hidden) {
  if (el) el.hidden = !!hidden;
}

/** 結果画面の壁紙カードを、日干に合わせて差し替える。vars = { code, char, reading } */
export function updateWallpaperCard(card, vars) {
  if (!card) return;
  const code = vars && vars.code;
  if (!code) return;
  const name = fmtTemplate(card.dataset.wpNameFmt || "{reading}", vars);
  const title = fmtTemplate(card.dataset.wpTitleFmt || "{name}", { ...vars, name });
  const titleEl = card.querySelector("#wp-title");
  if (titleEl) titleEl.textContent = title;

  const sampleEls = [
    card.querySelector("#wp-preview-btn"),
    card.querySelector("#wp-save-btn"),
    card.querySelector("#wp-note"),
    card.querySelector("#wp-label"),
  ];
  const promoBox = card.querySelector("#wp-promo-box");

  if (!isSampleWallpaper(code)) {
    // 非サンプル（8種）: 保存経路は出さず、BOOTH 14種セットへの案内だけを静かに置く。
    sampleEls.forEach((el) => setHidden(el, true));
    setHidden(promoBox, false);
    card.dataset.wpSample = "false";
    card.dataset.wpCode = code;
    return;
  }

  const file = WALLPAPER_SAMPLE_BY_CODE[code];
  const src = wpPath(`/assets/wallpapers/${file}.webp`);
  const thumb = wpPath(`/assets/wallpapers/thumbs/${file}.webp`);
  const fileName = fmtTemplate(card.dataset.wpFileFmt || `${file}.webp`, vars);
  const previewAria = fmtTemplate(card.dataset.wpPreviewAriaFmt || "{name}", { ...vars, name });

  sampleEls.forEach((el) => setHidden(el, false));
  setHidden(promoBox, true);

  const thumbImg = card.querySelector("#wp-thumb");
  if (thumbImg) {
    thumbImg.src = thumb;
    thumbImg.alt = title;
  }

  const save = card.querySelector("#wp-save-btn");
  if (save) {
    save.href = src;
    save.setAttribute("download", fileName);
  }
  const preview = card.querySelector("[data-wp-preview]");
  if (preview) {
    preview.dataset.wpSrc = src;
    preview.dataset.wpName = title;
    preview.dataset.wpFile = fileName;
    preview.setAttribute("aria-label", previewAria);
  }
  card.dataset.wpFile = file;
  card.dataset.wpSample = "true";
  card.dataset.wpCode = code;
}

// ---------------------------------------------------------------------------
// 拡大プレビューのモーダル
// ---------------------------------------------------------------------------

let overlay = null;
let lastFocus = null;

function uiLabels() {
  const d = document.body ? document.body.dataset : {};
  return {
    close: d.wpClose || "Close",
    save: d.wpSave || "Save",
    note: d.wpNote || "",
  };
}

function ensureOverlay() {
  if (overlay) return overlay;
  const labels = uiLabels();
  overlay = document.createElement("div");
  overlay.className = "lightbox wp-modal";
  overlay.id = "wp-modal";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "wp-modal-name");
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="lightbox-top">
      <span class="lightbox-count">1152 × 2096 ・ WebP</span>
      <button type="button" class="lightbox-close" aria-label="${labels.close}">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    <div class="lightbox-stage"><img alt="" decoding="async" /></div>
    <div class="lightbox-caption">
      <h3 class="lightbox-name" id="wp-modal-name"></h3>
    </div>
    <div class="wp-modal-actions">
      <a class="btn btn-gold btn-block wp-modal-save" href="#" download></a>
      <p class="wp-modal-note"></p>
    </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector(".lightbox-close").addEventListener("click", closeOverlay);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay || e.target.classList.contains("lightbox-stage")) closeOverlay();
  });
  return overlay;
}

function openOverlay({ src, name, file, trigger }) {
  const el = ensureOverlay();
  const labels = uiLabels();
  lastFocus = trigger || null;
  const img = el.querySelector(".lightbox-stage img");
  img.src = src;
  img.alt = name;
  el.querySelector("#wp-modal-name").textContent = name;
  const save = el.querySelector(".wp-modal-save");
  save.href = src;
  save.setAttribute("download", file);
  save.textContent = labels.save;
  el.querySelector(".wp-modal-note").textContent = labels.note;
  el.hidden = false;
  document.body.classList.add("no-scroll");
  el.querySelector(".lightbox-close").focus();
}

function closeOverlay() {
  if (!overlay || overlay.hidden) return;
  overlay.hidden = true;
  document.body.classList.remove("no-scroll");
  if (lastFocus) lastFocus.focus();
}

function setupWallpaper() {
  const triggers = Array.from(document.querySelectorAll("[data-wp-preview]"));
  if (!triggers.length) return;
  triggers.forEach((el) => {
    el.addEventListener("click", () => {
      const src = el.dataset.wpSrc;
      if (!src) return;
      openOverlay({
        src,
        name: el.dataset.wpName || "",
        file: el.dataset.wpFile || "",
        trigger: el,
      });
    });
  });
  window.addEventListener("keydown", (e) => {
    if (!overlay || overlay.hidden) return;
    if (e.key === "Escape") closeOverlay();
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupWallpaper);
else setupWallpaper();
