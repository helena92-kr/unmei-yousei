// 「今日のおみくじ」ページの動き。
import { computeSaju, isValidDate } from "./saju.js";
import { STEM_INFO, sitePath } from "./data.js";
import {
  drawOmikuji,
  todayJst,
  isValidDateStr,
  formatDateJa,
  omikujiShareText,
} from "./omikuji.js";
import { shareLinks, copyText, showToast } from "./share.js";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const CODE_TO_STEM = Object.fromEntries(Object.entries(STEM_INFO).map(([k, v]) => [v.code, k]));

const state = {
  date: todayJst(),
  stem: "甲",
  mode: "select",
};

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
  const label = formatDateJa(state.date);
  $("#omikuji-date").textContent = state.date === today ? `今日：${label}` : `${label}のおみくじ`;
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

  $("#omi-stem-label").textContent = `${result.stemLabel} の今日のおみくじ`;
  $("#omi-grade").textContent = result.grade.name;
  $("#omi-grade-summary").textContent = result.grade.summary;
  $("#omi-seal").style.setProperty("--seal", result.grade.color);
  $("#omi-message").textContent = result.message;
  $("#omi-color-swatch").style.background = result.colorHex;
  $("#omi-color-name").textContent = result.colorName;
  $("#omi-prop-name").textContent = result.propName;
  $("#omi-prop-tip").textContent = result.propTip;

  const shareUrl = `${location.origin}${sitePath(`/omikuji/?d=${state.date}&stem=${STEM_INFO[state.stem].code}`)}`;
  const links = shareLinks({ text: omikujiShareText(result), url: shareUrl });
  $("#omi-share-x").href = links.x;
  $("#omi-share-line").href = links.line;
  $("#omi-share-threads").href = links.threads;
  $("#omi-copy").dataset.url = shareUrl;

  try {
    const url = new URL(location.href);
    url.searchParams.set("d", state.date);
    url.searchParams.set("stem", STEM_INFO[state.stem].code);
    history.replaceState(null, "", url);
  } catch {
    // URL 更新に失敗しても表示は続ける
  }

  card.classList.remove("is-drawing");
  void card.offsetWidth;
  card.classList.add("is-drawing");

  if (reason === "birth") showToast("生年月日から日干を調べました");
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

function init() {
  const params = new URLSearchParams(location.search);
  const d = params.get("d");
  if (d && isValidDateStr(d)) state.date = d;
  const stemParam = params.get("stem");
  if (stemParam && CODE_TO_STEM[stemParam]) state.stem = CODE_TO_STEM[stemParam];

  // 日干セレクトを値（十干）で初期化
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
    showToast(ok ? "リンクをコピーしました" : "コピーできませんでした");
  });

  $("#birth-stem-btn").addEventListener("click", () => {
    const y = Number($("#omi-year").value);
    const m = Number($("#omi-month").value);
    const dd = Number($("#omi-day").value);
    if (!y || !m || !dd) {
      showToast("生まれた年・月・日をすべてえらんでください");
      return;
    }
    if (!isValidDate(y, m, dd)) {
      showToast("存在しない日付です。月と日を確認してください");
      return;
    }
    const saju = computeSaju(y, m, dd, null);
    state.stem = saju.dayStem;
    sel.value = state.stem;
    setMode("select");
    draw("birth");
  });

  // 初回描画（今日・選択中の日干でおみくじを表示）
  draw("init");
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
