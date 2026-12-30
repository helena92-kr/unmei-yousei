// 「今日のおみくじ」— 日付（日本時間）と日干から決まる、毎日同じ結果になるおみくじ。
import { ELEMENTS, ELEMENT_INFO, STEM_INFO } from "./data.js";

export const GRADES = [
  {
    key: "daikichi",
    name: "大吉",
    color: "#b8860b",
    weight: 14,
    summary: "いちばん明るい風が吹く日",
    messages: [
      "今日は風があなたの味方をしてくれる日。思い切って一歩を踏み出してみましょう。",
      "楽しみにしていたことに、うれしい知らせが届きそうです。",
      "小さな決断が、大きな流れを連れてきてくれます。",
    ],
  },
  {
    key: "chukichi",
    name: "中吉",
    color: "#c0662a",
    weight: 24,
    summary: "ほどよい追い風の日",
    messages: [
      "今日はほどよい追い風の日。できることから一つずつ進めてみましょう。",
      "いつもより丁寧に過ごすと、いいことが見つかりそうです。",
      "人にやさしくすると、その分だけ返ってくる日です。",
    ],
  },
  {
    key: "shokichi",
    name: "小吉",
    color: "#2f7d5b",
    weight: 24,
    summary: "小さな幸せに気づく日",
    messages: [
      "小さな幸せを見つけるのが上手な日。こまめな休憩が運気のコツです。",
      "急がずに、今あるものの中から楽しみを見つけてみましょう。",
      "部屋の片隅を少し整えると、気持ちもすっきりしそうです。",
    ],
  },
  {
    key: "kichi",
    name: "吉",
    color: "#1c3f8f",
    weight: 22,
    summary: "落ち着いた運気の日",
    messages: [
      "今日は落ち着いた運気。ふだんどおりに過ごすのがいちばんの開運法です。",
      "まわりに合わせながら、自分のペースも守りましょう。",
      "早めの就寝が、明日の運気を育ててくれます。",
    ],
  },
  {
    key: "suekichi",
    name: "末吉",
    color: "#6b5b95",
    weight: 16,
    summary: "これから運が育つ日",
    messages: [
      "これから運が育つ日。焦らず、種をまくつもりで過ごしてみましょう。",
      "うまくいかないことがあっても、あとから意味が見えてきそうです。",
      "今日の小さな我慢は、明日の笑顔の貯金になります。",
    ],
  },
];

/** 日本時間（UTC+9）の YYYY-MM-DD。 */
export function todayJst(now = new Date()) {
  const t = new Date(now.getTime() + 9 * 3600 * 1000);
  return t.toISOString().slice(0, 10);
}

export function isValidDateStr(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** 日本語の日付ラベル（例: 2026年12月29日（火））。 */
export function formatDateJa(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const wd = ["日", "月", "火", "水", "木", "金", "土"][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${y}年${m}月${d}日（${wd}）`;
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

/**
 * 日付と日干から決定的におみくじを引く。
 * @param {string} dateStr YYYY-MM-DD（日本時間）
 * @param {string|null} stem 十干（甲〜癸）。省略時は日付だけから。
 */
export function drawOmikuji(dateStr, stem = null) {
  const seed = hashStr(`${dateStr}|${stem ?? "any"}`);
  const rnd = mulberry32(seed);

  const total = GRADES.reduce((sum, g) => sum + g.weight, 0);
  let pick = rnd() * total;
  let grade = GRADES[GRADES.length - 1];
  for (const g of GRADES) {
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
    // カラーとお守り小物が同じ五行にならないように、次の五行へずらす（決定的）。
    propElement = ELEMENTS[(ELEMENTS.indexOf(propElement) + 1) % ELEMENTS.length];
  }

  const color = ELEMENT_INFO[colorElement];
  const prop = ELEMENT_INFO[propElement];
  const stemInfo = stem ? STEM_INFO[stem] : null;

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
    propTip: prop.propTip,
    stemLabel: stemInfo ? `${stem}（${stemInfo.kana}）` : null,
  };
}

/** 共有用テキスト。 */
export function omikujiShareText(result) {
  const stemPart = result.stem ? `${result.stemLabel}の今日のおみくじ` : "今日のおみくじ";
  return `${stemPart}は「${result.grade.name}」。ラッキーカラーは${result.colorName}、お守り小物は${result.propName}でした。 #運命の妖精たち #おみくじ`;
}
