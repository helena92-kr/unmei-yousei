// 多言語ページ共通の小さなユーティリティ（한국어 / English / 繁體中文）。
// 計算ロジックは日本語版と同じ saju.js を共有する。

export const BASE_PATH = new URL("../../", import.meta.url).pathname.replace(/\/+$/, "");

export function sitePath(path) {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

export function currentLang() {
  return document.documentElement.dataset.lang || "ko";
}

/** 言語データモジュール（build_i18n.py が生成）を読み込む。 */
export async function loadLang(lang) {
  const url = new URL(`./i18n/${lang}.js`, import.meta.url).href;
  return import(url);
}

/** "{name}" のようなプレースホルダを置き換える。 */
export function fmt(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/** YYYY-MM-DD を言語ごとの日付ラベルにする（date_fmt を使用）。 */
export function formatDate(dateStr, L, fmtKey = "date_fmt") {
  const [y, m, d] = dateStr.split("-").map(Number);
  const wd = L.WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return fmt(L.STR[fmtKey], { y, m, d, wd, mon: L.MONTHS ? L.MONTHS[m - 1] : String(m) });
}

export function fairyName(L, dayStem, lackElement) {
  const s = L.STEM_INFO[dayStem];
  const e = L.ELEMENT_INFO[lackElement];
  if (!s || !e) return "";
  return fmt(L.FAIRY_NAME_FMT, { stem: s.name_call, elem: e.name_part });
}

export function fairySlug(L, dayStem, lackElement) {
  return `${L.STEM_INFO[dayStem].code}-${L.ELEMENT_INFO[lackElement].code}`;
}

export function fairyImageUrl(L, gender, dayStem, lackElement, variant) {
  const slug = fairySlug(L, dayStem, lackElement);
  let dir = "fairies";
  if (gender === "male") dir = variant === "classic" ? "fairies-male-classic" : "fairies-male";
  else dir = variant === "classic" ? "fairies-classic" : "fairies";
  return sitePath(`/assets/${dir}/${slug}.webp`);
}
