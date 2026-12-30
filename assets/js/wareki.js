// 和暦（昭和・平成・令和）まわりの小さなユーティリティ。

export const ERAS = [
  { key: "reiwa", name: "令和", startYear: 2019, start: [2019, 5, 1], offset: 2018 },
  { key: "heisei", name: "平成", startYear: 1989, start: [1989, 1, 8], offset: 1988 },
  { key: "showa", name: "昭和", startYear: 1926, start: [1926, 12, 25], offset: 1925 },
];

export const MIN_YEAR = 1930;
export const MAX_YEAR = 2026;

function cmp(a, b) {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

/** 西暦の年月日 → 和暦ラベル（例: 平成4年）。範囲外は null。 */
export function toWareki(year, month, day) {
  const ymd = [year, month, day];
  for (const era of ERAS) {
    if (cmp(ymd, era.start) >= 0) {
      const n = year - era.offset;
      return n === 1 ? `${era.name}元年` : `${era.name}${n}年`;
    }
  }
  return null;
}

/** 年だけがわかっているときの和暦（境界の年は新しい元号を優先）。 */
export function eraOfYear(year) {
  if (year >= 2019) return { era: "reiwa", n: year - 2018 };
  if (year >= 1989) return { era: "heisei", n: year - 1988 };
  return { era: "showa", n: year - 1925 };
}

/** 和暦の年一覧（1930〜2026 に対応する範囲）。 */
export function eraYears(eraKey) {
  const ranges = {
    showa: [1930, 1989], // 昭和5年〜昭和64年
    heisei: [1989, 2019], // 平成元年〜平成31年
    reiwa: [2019, MAX_YEAR], // 令和元年〜令和8年
  };
  const [from, to] = ranges[eraKey] ?? ranges.heisei;
  const offset = { showa: 1925, heisei: 1988, reiwa: 2018 }[eraKey];
  const out = [];
  for (let y = from; y <= to; y += 1) {
    const n = y - offset;
    out.push({ year: y, label: n === 1 ? "元" : String(n) });
  }
  return out;
}
