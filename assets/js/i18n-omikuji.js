// 多言語版「今日の籤詩 / Daily Fortune / 오늘의 운세」ページの動き。
// 日本語版 omikuji.js と同じく、日付（日本時間）と日干から決定的に決まる。同じ入力なら4言語とも同じ等級になる。
import { computeSaju, isValidDate } from "./saju.js";
import { loadLang, currentLang, fmt, formatDate, sitePath } from "./i18n-common.js";
import { shareLinks, copyText, showToast } from "./share.js";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

let L = null;
let STR = null;
let CODE_TO_STEM = {};

const state = {
  date: null,
  stem: "甲",
  mode: "select",
};

/** 日本時間（UTC+9）の YYYY-MM-DD。 */
function todayJst(now = new Date()) {
  const t = new Date(now.getTime() + 9 * 3600 * 1000);
  return t.toISOString().slice(0, 10);
}

function isValidDateStr(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ELEMENTS = ["木", "火", "土", "金", "水"];

/** 日付と日干から決定的におみくじを引く（日本語版 omikuji.js と同じ手順）。 */
function drawOmikuji(dateStr, stem) {
  const seed = hashStr(`${dateStr}|${stem ?? "any"}`);
  const rnd = mulberry32(seed);
  const grades = L.OMIKUJI_GRADES;

  const total = grades.reduce((sum, g) => sum + g.weight, 0);
  let pick = rnd() * total;
  let grade = grades[grades.length - 1];
  for (const g of grades) {
    pick -= g.weight;
    if (pick < 0) {
      grade = g;
      break;
    }
  }
  const message = grade.messages[Math.floor(rnd() * grade.messages.length)];
  const colorElement = ELEMENTS[Math.floor(rnd() * ELEMENTS.length)];
  let propElement = ELEMENTS[Math.floor(rnd() * ELEMENTS.length)];
  if (propElement === colorElement) {
    propElement = ELEMENTS[(ELEMENTS.indexOf(propElement) + 1) % ELEMENTS.length];
  }
  const color = L.ELEMENT_INFO[colorElement];
  const prop = L.ELEMENT_INFO[propElement];
  const stemInfo = stem ? L.STEM_INFO[stem] : null;

  return {
    date: dateStr,
    stem: stem ?? null,
    grade,
    message,
    colorElement,
    colorName: color.color,
    colorHex: color.hex,
    propElement,
    propName: prop.prop,
    propTip: prop.prop_tip,
    stemLabel: stemInfo
      ? fmt(STR.omi_stem_short_fmt, { reading: stemInfo.reading, char: stemInfo.char })
      : null,
  };
}

function setMode(mode) {
  state.mode = mode;
  $$("[data-stem-mode]").forEach((btn) => {
    const active = btn.dataset.stemMode === mode;
    btn.setAttribute("aria-pressed", String(active));
    btn.classList.toggle("is-active", active);
  });
  $("#stem-panel").hidden = mode !== "select";
  $("#birth-panel").hidden = mode !== "birth";
}

function updateDateLabel() {
  const today = todayJst();
  const label = formatDate(state.date, L, "date_fmt");
  $("#omikuji-date").textContent = state.date === today ? fmt(STR.omi_date_today, { label }) : fmt(STR.omi_date_other, { label });
  $("#omikuji-date-inline").textContent = label;
}

function draw(reason) {
  const result = drawOmikuji(state.date, state.stem);
  const card = $("#omikuji-result");
  card.dataset.grade = result.grade.name;
  card.dataset.gradeKey = result.grade.key;
  card.dataset.color = result.colorName;
  card.dataset.colorElement = result.colorElement;
  card.dataset.prop = result.propName;
  card.dataset.propElement = result.propElement;
  card.dataset.stem = result.stem;
  card.dataset.date = result.date;

  $("#omi-stem-label").textContent = fmt(STR.omi_stem_result_fmt, { stem: result.stemLabel });
  $("#omi-grade").textContent = result.grade.name;
  $("#omi-grade-summary").textContent = result.grade.summary;
  $("#omi-seal").style.setProperty("--seal", result.grade.color);
  $("#omi-message").textContent = result.message;
  $("#omi-color-swatch").style.background = result.colorHex;
  $("#omi-color-name").textContent = result.colorName;
  $("#omi-prop-name").textContent = result.propName;
  $("#omi-prop-tip").textContent = result.propTip;

  const shareUrl = `${location.origin}${sitePath(`/${L.LANG}/omikuji/?d=${state.date}&stem=${L.STEM_INFO[state.stem].code}`)}`;
  const shareText = result.stem
    ? fmt(STR.omi_share_with_stem, { stem: result.stemLabel, grade: result.grade.name, color: result.colorName, prop: result.propName })
    : fmt(STR.omi_share_no_stem, { grade: result.grade.name, color: result.colorName, prop: result.propName });
  const links = shareLinks({ text: shareText, url: shareUrl });
  $("#omi-share-x").href = links.x;
  $("#omi-share-line").href = links.line;
  $("#omi-share-threads").href = links.threads;
  $("#omi-copy").dataset.url = shareUrl;

  try {
    const url = new URL(location.href);
    url.searchParams.set("d", state.date);
    url.searchParams.set("stem", L.STEM_INFO[state.stem].code);
    history.replaceState(null, "", url);
  } catch {
    // URL 更新に失敗しても表示は続ける
  }

  card.classList.remove("is-drawing");
  void card.offsetWidth;
  card.classList.add("is-drawing");

  if (reason === "birth") showToast(STR.omi_toast_birth);
  syncLangLinks();
}

// 言語スイッチャー: 同じ日付・日干のまま他言語の /omikuji/ へ移動できるようクエリを引き継ぐ
function syncLangLinks() {
  try {
    const qs = location.search;
    if (!qs) return;
    document.querySelectorAll(".lang-menu a").forEach((a) => {
      const u = new URL(a.href, location.href);
      if (/\/omikuji\/$/.test(u.pathname)) {
        u.search = qs;
        a.href = u.href;
      }
    });
  } catch {
    // URL 更新に失敗しても表示は続ける
  }
}

async function init() {
  L = await loadLang(currentLang());
  STR = L.STR;
  CODE_TO_STEM = Object.fromEntries(Object.entries(L.STEM_INFO).map(([k, v]) => [v.code, k]));

  state.date = todayJst();
  const params = new URLSearchParams(location.search);
  const d = params.get("d");
  if (d && isValidDateStr(d)) state.date = d;
  const stemParam = params.get("stem");
  if (stemParam && CODE_TO_STEM[stemParam]) state.stem = CODE_TO_STEM[stemParam];

  const sel = $("#stem-select");
  sel.value = state.stem;

  updateDateLabel();
  setMode("select");

  $$("[data-stem-mode]").forEach((btn) => btn.addEventListener("click", () => setMode(btn.dataset.stemMode)));
  sel.addEventListener("change", () => {
    state.stem = sel.value;
  });
  $("#draw-btn").addEventListener("click", () => draw("button"));
  $("#omi-copy").addEventListener("click", async () => {
    const ok = await copyText($("#omi-copy").dataset.url);
    showToast(ok ? STR.toast_copied : STR.toast_copy_fail);
  });

  $("#birth-stem-btn").addEventListener("click", () => {
    const y = Number($("#omi-year").value);
    const m = Number($("#omi-month").value);
    const dd = Number($("#omi-day").value);
    if (!y || !m || !dd) {
      showToast(STR.err_pick);
      return;
    }
    if (!isValidDate(y, m, dd)) {
      showToast(STR.err_invalid);
      return;
    }
    const saju = computeSaju(y, m, dd, null);
    state.stem = saju.dayStem;
    sel.value = state.stem;
    setMode("select");
    draw("birth");
  });

  draw("init");
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
