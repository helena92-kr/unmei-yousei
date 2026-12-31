// 多言語版トップページの診断フォームと結果カード（한국어 / English / 繁體中文 共通）。
// 日本語版 app.js と同じ DOM・同じ saju.js 計算を使い、文字だけ言語データから出す。
import { computeSaju, isValidDate } from "./saju.js";
import {
  loadLang,
  currentLang,
  fmt,
  formatDate,
  fairyName,
  fairySlug,
  fairyImageUrl,
  sitePath,
} from "./i18n-common.js";
import { shareLinks, copyText, showToast } from "./share.js";
import { makeResultCardI18n, saveCanvasAsPng } from "./i18n-card.js";
import { updateWallpaperCard } from "./wallpaper.js";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

let L = null;
let STR = null;

const state = {
  gender: "female",
  hour: "unknown",
  variant: "fresh",
  result: null, // { saju, name, dateLabel }
  pushed: false,
  saved: false,
};

function selectedGender() {
  const el = $("[data-gender].is-selected");
  return el ? el.dataset.gender : state.gender;
}

function setGender(gender) {
  state.gender = gender;
  $$("[data-gender]").forEach((btn) => {
    const active = btn.dataset.gender === gender;
    btn.setAttribute("aria-pressed", String(active));
    btn.classList.toggle("is-selected", active);
  });
}

function showError(message) {
  const el = $("#form-error");
  el.textContent = message;
  el.hidden = !message;
}

function handleSubmit(event) {
  event.preventDefault();
  const year = Number($("#year-select").value);
  const month = Number($("#month-select").value);
  const day = Number($("#day-select").value);
  if (!year || !month || !day) {
    showError(STR.err_pick);
    return;
  }
  if (!isValidDate(year, month, day)) {
    showError(STR.err_invalid);
    return;
  }
  const hourValue = state.hour === "unknown" || !$("#hour-select") ? null : Number(state.hour);
  const saju = computeSaju(year, month, day, hourValue);
  const name = fairyName(L, saju.dayStem, saju.lackElement);
  const dateLabel = formatDate(
    `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    L,
    "result_date_fmt",
  );
  showError("");
  state.result = { saju, name, dateLabel };
  state.variant = Math.random() < 0.5 ? "classic" : "fresh";
  state.saved = false;
  renderResult();
  showResultView(true);
}

function showResultView(push = true) {
  $("#hero").hidden = true;
  $("#form-section").hidden = true;
  const section = $("#result-section");
  section.hidden = false;
  if (push && !state.pushed) {
    history.pushState({ result: true }, "");
    state.pushed = true;
  }
  window.scrollTo({ top: 0, behavior: "instant" });
  const heading = $("#result-heading");
  if (heading && typeof heading.scrollIntoView === "function") {
    // 固定ヘッダーにタイトルが隠れない位置までスクロールする（html の scroll-padding-top を考慮）
    heading.scrollIntoView({ block: "start", behavior: "instant" });
  }
  if (heading && typeof heading.focus === "function") heading.focus({ preventScroll: true });
}

function showFormView() {
  state.pushed = false;
  $("#result-section").hidden = true;
  $("#hero").hidden = false;
  $("#form-section").hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
}

function currentShareUrl() {
  const { saju } = state.result;
  const slug = fairySlug(L, saju.dayStem, saju.lackElement);
  return `${location.origin}${sitePath(`/${L.LANG}/`)}?f=${slug}-${state.gender}-${state.variant}`;
}

function currentShareText() {
  return fmt(STR.share_text_fmt, { name: state.result.name });
}

function updateShare() {
  const links = shareLinks({ text: currentShareText(), url: currentShareUrl() });
  $("#share-x").href = links.x;
  $("#share-line").href = links.line;
  $("#share-threads").href = links.threads;
  $("#copy-link").dataset.url = currentShareUrl();
}

// 画像は読み込み完了してから表示する（前の結果や既定画像が一瞬見えるのを防ぐ）
function setImageWhenLoaded(img, url, alt) {
  if (!img) return;
  img.hidden = true;
  img.onload = () => {
    img.hidden = false;
  };
  img.onerror = () => {
    img.hidden = false;
  };
  img.src = url;
  if (alt !== undefined) img.alt = alt;
}

function updateVariant() {
  const { saju } = state.result;
  const variant = state.variant;
  const url = fairyImageUrl(L, state.gender, saju.dayStem, saju.lackElement, variant);
  const img = $("#result-img");
  setImageWhenLoaded(img, url, `${state.result.name} ・ ${STR["gender_" + state.gender]} ・ ${STR["variant_" + variant]}`);
  $("#result-gender-label").textContent = `${STR["gender_" + state.gender]} ・ ${STR["variant_" + variant]}`;
  $$("[data-variant]").forEach((btn) => {
    const active = btn.dataset.variant === variant;
    btn.setAttribute("aria-pressed", String(active));
    btn.classList.toggle("is-active", active);
    const sub = btn.querySelector("[data-variant-sub]");
    if (sub) sub.textContent = active ? STR.variant_shown : sub.dataset.defaultLabel || "";
  });
  state.saved = false;
  updateSaveButton();
  updateShare();
}

function updateSaveButton() {
  const btn = $("#save-card-btn");
  if (!btn) return;
  btn.textContent = state.saved ? STR.save_btn_saved : STR.save_btn;
  $("#save-note").textContent = state.saved ? STR.save_note_saved : STR.save_note;
}

function renderResult() {
  const { saju, name, dateLabel } = state.result;
  const stem = L.STEM_INFO[saju.dayStem];
  const el = L.ELEMENT_INFO[saju.lackElement];

  const section = $("#result-section");
  section.dataset.name = name;
  section.dataset.dayStem = saju.dayStem;
  section.dataset.lack = saju.lackElement;

  $("#result-name").textContent = name;
  $("#result-title").textContent = stem.title;
  $("#result-daystem").textContent = fmt(STR.daystem_fmt, {
    reading: stem.reading,
    char: stem.char,
    symbol: stem.symbol,
  });
  $("#result-lack").textContent = fmt(STR.lack_fmt, {
    reading: el.reading,
    char: el.char,
    prop: el.prop,
  });
  $("#result-propline").textContent = el.prop_line;
  $("#result-type").textContent = fmt(STR.type_fmt, {
    type: stem.type,
    reading: stem.reading,
    char: stem.char,
  });
  $("#result-typedesc").textContent = stem.desc;
  $("#result-oneline").textContent = fmt(STR.quote_fmt, { text: stem.one_line });
  // 日干タイプカードの代表妖精（十干10種）
  setImageWhenLoaded($("#result-stem-img"), sitePath(`/assets/remake/${stem.code}.webp`), stem.title);
  // 無料スマホ壁紙（日干の妖精の壁紙カード）
  updateWallpaperCard($("#wallpaper-card"), { code: stem.code, char: stem.char, reading: stem.reading });
  if (dateLabel) {
    $("#result-wareki").textContent = dateLabel;
    $("#result-lead-rest").textContent = STR.result_lead_rest;
  } else {
    $("#result-wareki").textContent = "";
    $("#result-lead-rest").textContent = STR.result_lead_nodate;
  }

  $$("[data-variant-thumb]").forEach((thumb) => {
    const v = thumb.dataset.variantThumb;
    thumb.src = fairyImageUrl(L, state.gender, saju.dayStem, saju.lackElement, v);
    thumb.alt = "";
  });

  $("#omikuji-link").href = sitePath(`/${L.LANG}/omikuji/?stem=${stem.code}`);
  $("#unsei-link").href = sitePath(`/${L.LANG}/unsei/2027/#${stem.code}`);
  updateVariant();
}

// 韓国語は対応端末なら Web Share API（ファイル添付）を使う。未対応なら従来のPNGダウンロードへ。
async function shareCanvasIfSupported(canvas, filename, title) {
  if (L.LANG !== "ko") return "unsupported";
  if (typeof navigator === "undefined" || typeof navigator.share !== "function" || typeof File !== "function") {
    return "unsupported";
  }
  try {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return "unsupported";
    const file = new File([blob], filename, { type: "image/png" });
    if (typeof navigator.canShare === "function" && !navigator.canShare({ files: [file] })) {
      return "unsupported";
    }
    await navigator.share({ files: [file], title, text: currentShareText() });
    return "shared";
  } catch (err) {
    if (err && err.name === "AbortError") return "cancelled";
    return "unsupported";
  }
}

async function handleSaveCard() {
  if (!state.result) return;
  const { saju, name } = state.result;
  const btn = $("#save-card-btn");
  btn.disabled = true;
  try {
    const imageUrl = fairyImageUrl(L, state.gender, saju.dayStem, saju.lackElement, state.variant);
    const canvas = await makeResultCardI18n(L, {
      imageUrl,
      dayStem: saju.dayStem,
      lackElement: saju.lackElement,
      gender: state.gender,
      variant: state.variant,
    });
    const filename = fmt(STR.card_filename_fmt, { name, variant: STR["variant_" + state.variant] });
    const shared = await shareCanvasIfSupported(canvas, filename, name);
    if (shared === "shared") {
      state.saved = true;
      updateSaveButton();
      showToast(STR.toast_saved);
      return;
    }
    if (shared === "cancelled") return;
    const ok = await saveCanvasAsPng(canvas, filename);
    if (ok) {
      state.saved = true;
      updateSaveButton();
      showToast(STR.toast_saved);
    } else {
      showToast(STR.toast_save_fail);
    }
  } catch {
    showToast(STR.toast_save_fail2);
  } finally {
    btn.disabled = false;
  }
}

function tryDeepLink() {
  const params = new URLSearchParams(location.search);
  const f = params.get("f");
  if (!f) return false;
  const m = f.match(/^([a-z]+)-([a-z]+)-(female|male)-(classic|fresh)$/);
  if (!m) return false;
  const codeToStem = Object.fromEntries(Object.entries(L.STEM_INFO).map(([k, v]) => [v.code, k]));
  const codeToElem = Object.fromEntries(Object.entries(L.ELEMENT_INFO).map(([k, v]) => [v.code, k]));
  const dayStem = codeToStem[m[1]];
  const lackElement = codeToElem[m[2]];
  if (!dayStem || !lackElement) return false;
  state.gender = m[3];
  state.variant = m[4];
  state.saved = false;
  state.result = {
    saju: { dayStem, lackElement },
    name: fairyName(L, dayStem, lackElement),
    dateLabel: null,
  };
  setGender(state.gender);
  renderResult();
  showResultView(false);
  return true;
}

async function init() {
  L = await loadLang(currentLang());
  STR = L.STR;

  setGender(selectedGender());
  setupHour();
  $("#diagnose-form").addEventListener("submit", handleSubmit);

  $$("[data-gender]").forEach((btn) =>
    btn.addEventListener("click", () => {
      setGender(btn.dataset.gender);
      if (state.result) {
        updateVariant();
      }
    }),
  );

  $$("[data-variant]").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (state.result) {
        state.variant = btn.dataset.variant;
        updateVariant();
      }
    }),
  );

  $("#save-card-btn").addEventListener("click", () => void handleSaveCard());
  $("#copy-link").addEventListener("click", async () => {
    const ok = await copyText($("#copy-link").dataset.url || currentShareUrl());
    showToast(ok ? STR.toast_copied : STR.toast_copy_fail);
  });
  $("#again-btn").addEventListener("click", () => {
    if (state.pushed) history.back();
    else showFormView();
  });
  window.addEventListener("popstate", () => {
    state.pushed = false;
    if (!$("#result-section").hidden) showFormView();
  });

  updateSaveButton();
  tryDeepLink();
}

function setupHour() {
  const sel = $("#hour-select");
  if (!sel) return;
  sel.addEventListener("change", (e) => {
    state.hour = e.target.value;
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
