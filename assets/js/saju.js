// 四柱推命の簡易計算（日本語版）
// 既存アプリ saju.ts の計算ロジックをそのまま移植したもの。
// 計算はすべて端末（ブラウザ）の中で完結し、生年月日はどこにも送信・保存しない。
// 基準点: 2024-01-01 = 甲子日。年柱は立春（2/4 近似）、月柱は節入り（近似日）基準。

export const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
export const ELEMENTS = ["木", "火", "土", "金", "水"];

const STEM_ELEMENT = ["木", "木", "火", "火", "土", "土", "金", "金", "水", "水"];
const BRANCH_ELEMENT = ["水", "土", "木", "木", "土", "火", "火", "土", "金", "金", "土", "水"];

// 12節気のおおよその開始日 [月, 日, 月支index]。立春から寅月。
const TERM_STARTS = [
  [1, 6, 1], // 小寒・丑月
  [2, 4, 2], // 立春・寅月
  [3, 6, 3], // 啓蟄・卯月
  [4, 5, 4], // 清明・辰月
  [5, 6, 5], // 立夏・巳月
  [6, 6, 6], // 芒種・午月
  [7, 7, 7], // 小暑・未月
  [8, 8, 8], // 立秋・申月
  [9, 8, 9], // 白露・酉月
  [10, 8, 10], // 寒露・戌月
  [11, 7, 11], // 立冬・亥月
  [12, 7, 0], // 大雪・子月
];

function monthBranchIndex(month, day) {
  let branch = 0; // 1/1〜小寒前日までは子月
  for (const [m, d, b] of TERM_STARTS) {
    if (month > m || (month === m && day >= d)) branch = b;
  }
  return branch;
}

/**
 * @param {number} year
 * @param {number} month
 * @param {number} day
 * @param {number|null} hour 0〜23、わからなければ null
 * @returns {{dayStem:string, dayElement:string, lackElement:string, yearStem:string, yearBranch:string, counts:Record<string,number>}}
 */
export function computeSaju(year, month, day, hour) {
  // 年柱: 立春（2/4 近似）より前なら前年
  const beforeRisshun = month < 2 || (month === 2 && day < 4);
  const effYear = beforeRisshun ? year - 1 : year;
  const yearStemIdx = (((effYear - 4) % 10) + 10) % 10;
  const yearBranchIdx = (((effYear - 4) % 12) + 12) % 12;

  // 月柱: 節入り基準の月支 + 五虎遁
  const mBranch = monthBranchIndex(month, day);
  const monthStartStem = ((yearStemIdx % 5) * 2 + 2) % 10;
  const monthOffset = (mBranch - 2 + 12) % 12;
  const monthStemIdx = (monthStartStem + monthOffset) % 10;

  // 日柱: 2024-01-01 甲子日基準。23時以降は夜子日として翌日扱い。
  const dayShift = hour !== null && hour >= 23 ? 1 : 0;
  const days =
    Math.round(
      (Date.UTC(year, month - 1, day) - Date.UTC(2024, 0, 1)) / 86400000,
    ) + dayShift;
  const dayIdx = ((days % 60) + 60) % 60;
  const dayStemIdx = dayIdx % 10;
  const dayBranchIdx = dayIdx % 12;

  // 時柱: 2時間ごとの時支 + 五鼠遁
  let hourPillar = null;
  if (hour !== null) {
    const hBranch = Math.floor(((hour + 1) % 24) / 2);
    const hourStartStem = (dayStemIdx % 5) * 2;
    const hStemIdx = (hourStartStem + hBranch) % 10;
    hourPillar = { stemElement: STEM_ELEMENT[hStemIdx], branchElement: BRANCH_ELEMENT[hBranch] };
  }

  const pillars = [
    { stemElement: STEM_ELEMENT[yearStemIdx], branchElement: BRANCH_ELEMENT[yearBranchIdx] },
    { stemElement: STEM_ELEMENT[monthStemIdx], branchElement: BRANCH_ELEMENT[mBranch] },
    { stemElement: STEM_ELEMENT[dayStemIdx], branchElement: BRANCH_ELEMENT[dayBranchIdx] },
  ];
  if (hourPillar) pillars.push(hourPillar);

  const counts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  for (const p of pillars) {
    counts[p.stemElement] += 1;
    counts[p.branchElement] += 1;
  }

  const dayElement = STEM_ELEMENT[dayStemIdx];
  // 足りない五行: 数が少ない順。同数なら日干の五行でないものを優先、次に木火土金水の順。
  const lackElement = [...ELEMENTS].sort((a, b) => {
    if (counts[a] !== counts[b]) return counts[a] - counts[b];
    if ((a === dayElement) !== (b === dayElement)) return a === dayElement ? 1 : -1;
    return ELEMENTS.indexOf(a) - ELEMENTS.indexOf(b);
  })[0];

  return {
    dayStem: STEMS[dayStemIdx],
    dayElement,
    lackElement,
    yearStem: STEMS[yearStemIdx],
    yearBranch: ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"][yearBranchIdx],
    counts,
  };
}

/** 実在する日付かどうか（西暦）。 */
export function isValidDate(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}
