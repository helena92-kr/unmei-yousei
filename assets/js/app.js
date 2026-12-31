// トップページの診断フォームと結果カード。
import { computeSaju, isValidDate } from "./saju.js";
import {
  STEM_INFO,
  ELEMENT_INFO,
  GENDER_LABEL,
  VARIANT_LABEL,
  fairyName,
  fairySlug,
  fairyImageUrl,
  stemLabel,
  lackLabel,
  BASE_PATH,
  sitePath,
} from "./data.js";
import { shareLinks, copyText, showToast } from "./share.js";
import { makeResultCard, saveCanvasAsPng } from "./card.js";
import { eraYears, eraOfYear } from "./wareki.js";
import { updateWallpaperCard } from "./wallpaper.js";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const state = {
  gender: "female",
  calendar: "west",
  hour: "unknown",
  variant: "fresh",
  result: null, // { saju, name }
  pushed: false,
  saved: false,
};

function readYear() {
  const y = Number($("#year-select").value);
  return Number.isFinite(y) && y > 0 ? y : null;
}

function populateEraYears(eraKey, selectedYear) {
  const sel = $("#era-year-select");
  const years = eraYears(eraKey);
  sel.innerHTML = years
    .map(({ year, label }) => `<option value="${year}">${label}年</option>`)
    .join("");
  if (selectedYear) {
    const match = years.find((y) => y.year === selectedYear);
    if (match) sel.value = String(match.year);
  }
}

function setupWareki() {
  const eraSel = $("#era-select");
  const yearSel = $("#year-select");

  populateEraYears(eraSel.value || "heisei", null);

  eraSel.addEventListener("change", () => {
    populateEraYears(eraSel.value, null);
    yearSel.value = $("#era-year-select").value;
  });
  $("#era-year-select").addEventListener("change", () => {
    yearSel.value = $("#era-year-select").value;
  });
  yearSel.addEventListener("change", () => {
    const y = Number(yearSel.value);
    if (!y) return;
    const { era, n } = eraOfYear(y);
    eraSel.value = era;
    populateEraYears(era, y);
    void n;
  });
}

function setCalendar(mode) {
  state.calendar = mode;
  $$("[data-calendar]").forEach((btn) => {
    const active = btn.dataset.calendar === mode;
    btn.setAttribute("aria-pressed", String(active));
    btn.classList.toggle("is-active", active);
  });
  const wareki = mode === "wareki";
  $("#wareki-controls").hidden = !wareki;
  $("#west-controls").hidden = wareki;
  if (wareki) {
    const y = readYear();
    if (y) {
      const { era } = eraOfYear(y);
      $("#era-select").value = era;
      populateEraYears(era, y);
    } else {
      populateEraYears($("#era-select").value || "heisei", null);
    }
  }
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
  const year = readYear();
  const month = Number($("#month-select").value);
  const day = Number($("#day-select").value);
  if (!year || !month || !day) {
    showError("生まれた年・月・日をすべてえらんでください。");
    return;
  }
  if (!isValidDate(year, month, day)) {
    showError("存在しない日付です。月と日をもう一度確認してください。");
    return;
  }
  const hourValue = state.hour === "unknown" ? null : Number(state.hour);
  const saju = computeSaju(year, month, day, hourValue);
  const name = fairyName(saju.dayStem, saju.lackElement);
  showError("");
  state.result = { saju, name, year, month, day };
  state.variant = Math.random() < 0.5 ? "classic" : "fresh";
  state.saved = false;
  renderResult();
  showResultView();
}

function showResultView() {
  $("#hero").hidden = true;
  $("#form-section").hidden = true;
  const section = $("#result-section");
  section.hidden = false;
  if (!state.pushed) {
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
  const slug = fairySlug(saju.dayStem, saju.lackElement);
  return `${location.origin}${sitePath(`/r/${slug}-${state.gender}-${state.variant}/`)}`;
}

function currentShareText() {
  return `生年月日で出会う守り妖精。わたしは『${state.result.name}』でした。 #運命の妖精たち #四柱推命`;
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
  const url = fairyImageUrl(state.gender, saju.dayStem, saju.lackElement, variant);
  const img = $("#result-img");
  setImageWhenLoaded(img, url, `${state.result.name}の妖精（${GENDER_LABEL[state.gender]}・${VARIANT_LABEL[variant]}）`);
  $("#result-gender-label").textContent = `${GENDER_LABEL[state.gender]} ・ ${VARIANT_LABEL[variant]}`;
  $$("[data-variant]").forEach((btn) => {
    const active = btn.dataset.variant === variant;
    btn.setAttribute("aria-pressed", String(active));
    btn.classList.toggle("is-active", active);
    const sub = btn.querySelector("[data-variant-sub]");
    if (sub) sub.textContent = active ? "表示中" : sub.dataset.defaultLabel || "";
  });
  state.saved = false;
  updateSaveButton();
  updateShare();
}

function updateSaveButton() {
  const btn = $("#save-card-btn");
  if (!btn) return;
  btn.textContent = state.saved ? "保存しました ・ もう一度保存する" : "妖精カードを保存";
  $("#save-note").textContent = state.saved
    ? "1080×1350 のPNG画像を保存しました。"
    : "1080×1350 のカード画像（PNG）としてダウンロードできます。";
}

function renderResult() {
  const { saju, name } = state.result;
  const stem = STEM_INFO[saju.dayStem];
  const el = ELEMENT_INFO[saju.lackElement];

  const section = $("#result-section");
  section.dataset.name = name;
  section.dataset.dayStem = saju.dayStem;
  section.dataset.lack = saju.lackElement;

  $("#result-name").textContent = name;
  $("#result-title").textContent = stem.title;
  $("#result-daystem").textContent = `${saju.dayStem}（${stem.kana}）・${stem.symbol}`;
  $("#result-lack").textContent = `${saju.lackElement}（${el.kana}）・${el.prop}の小物`;
  $("#result-propline").textContent = el.propLine;
  $("#result-type").textContent = `${stem.type}（${saju.dayStem}の日干）`;
  $("#result-typedesc").textContent = stem.desc;
  $("#result-oneline").textContent = `「${stem.oneLine}」`;
  $("#result-wareki").textContent = `${state.result.year}年${state.result.month}月${state.result.day}日`;

  // 日干タイプカードの代表妖精（十干10種）
  setImageWhenLoaded($("#result-stem-img"), `${BASE_PATH}/assets/remake/${stem.code}.webp`, stem.title);

  // 無料スマホ壁紙（日干の妖精の壁紙カード）
  updateWallpaperCard($("#wallpaper-card"), { code: stem.code, char: saju.dayStem, reading: stem.kana });

  // 二つの姿のサムネイル
  $$("[data-variant-thumb]").forEach((thumb) => {
    const v = thumb.dataset.variantThumb;
    thumb.src = fairyImageUrl(state.gender, saju.dayStem, saju.lackElement, v);
    thumb.alt = "";
  });

  $("#omikuji-link").href = `${BASE_PATH}/omikuji/?stem=${stem.code}`;
  $("#unsei-link").href = `${BASE_PATH}/unsei/2027/#${stem.code}`;
  updateVariant();
}

async function handleSaveCard() {
  if (!state.result) return;
  const { saju, name } = state.result;
  const btn = $("#save-card-btn");
  btn.disabled = true;
  try {
    const imageUrl = fairyImageUrl(state.gender, saju.dayStem, saju.lackElement, state.variant);
    const canvas = await makeResultCard({
      imageUrl,
      dayStem: saju.dayStem,
      lackElement: saju.lackElement,
      gender: state.gender,
      variant: state.variant,
    });
    const filename = `運命の妖精たち-${name}-${VARIANT_LABEL[state.variant]}.png`;
    const ok = await saveCanvasAsPng(canvas, filename);
    if (ok) {
      state.saved = true;
      updateSaveButton();
      showToast("妖精カードを保存しました");
    } else {
      showToast("画像を保存できませんでした");
    }
  } catch {
    showToast("画像を保存できませんでした。時間をおいて試してください。");
  } finally {
    btn.disabled = false;
  }
}

function init() {
  setGender("female");
  setCalendar("west");
  setupWareki();

  $$("[data-gender]").forEach((btn) => btn.addEventListener("click", () => setGender(btn.dataset.gender)));
  $$("[data-calendar]").forEach((btn) => btn.addEventListener("click", () => setCalendar(btn.dataset.calendar)));
  $("#hour-select").addEventListener("change", (e) => {
    state.hour = e.target.value;
  });
  $("#diagnose-form").addEventListener("submit", handleSubmit);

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
    showToast(ok ? "リンクをコピーしました" : "コピーできませんでした");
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
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
