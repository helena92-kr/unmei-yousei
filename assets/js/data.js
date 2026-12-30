// 画面用の日本語データ（十干・五行・妖精の名前と画像パス）。
// ビルド元の content.py と同じ内容をクライアント用に持っている。

export const ELEMENTS = ["木", "火", "土", "金", "水"];

export const STEM_INFO = {
  甲: {
    code: "gap",
    kana: "きのえ",
    element: "木",
    symbol: "大きな木",
    type: "まっすぐリーダータイプ",
    title: "まっすぐ空へ伸びる大木の妖精",
    nameCall: "こだち",
    oneLine: "みんなが迷っているとき、もう最初の一歩を踏み出している人です。",
    desc: "まっすぐ上を目指して伸びる大木の気質。まわりから頼られることが多く、いざというときに堂々と決められるタイプです。ただ、がんばりすぎて休むのを忘れやすいところがあるかもしれません。",
  },
  乙: {
    code: "eul",
    kana: "きのと",
    element: "木",
    symbol: "つる草と花",
    type: "しなやか調整役",
    title: "風にゆれても折れない花の妖精",
    nameCall: "はなづる",
    oneLine: "空気の変化をいち早く感じ取って、そっと場をととのえる人です。",
    desc: "しなやかに育つ草花の気質。人の気持ちの細かな動きに気づき、みんなが心地よくいられるように動けるタイプです。合わせすぎて疲れないよう、自分の希望も大切にしてみてくださいね。",
  },
  丙: {
    code: "byeong",
    kana: "ひのえ",
    element: "火",
    symbol: "太陽",
    type: "まぶしい太陽タイプ",
    title: "まわりをぱっと明るく照らす太陽の妖精",
    nameCall: "たいよう",
    oneLine: "好きな人のためなら、力を惜しまずぜんぶ注いでしまう人です。",
    desc: "太陽のようにまぶしく、まわりを明るく照らす気質。感情をまっすぐに表現できて、いるだけで場が温かくなるタイプです。その分、ひとりで充電する時間も必要かもしれません。",
  },
  丁: {
    code: "jeong",
    kana: "ひのと",
    element: "火",
    symbol: "ともしび・灯り",
    type: "静かな灯りタイプ",
    title: "静かに長く灯りつづける灯の妖精",
    nameCall: "ともしび",
    oneLine: "外からは静かに見えて、心の中では考えが何周もめぐっている人です。",
    desc: "ともしびのような、やわらかくて芯のある気質。落ち着いて見えても、内側では深く考えをめぐらせているタイプです。小さな灯りがそうであるように、近しい人をじんわり温める力があります。",
  },
  戊: {
    code: "mu",
    kana: "つちのえ",
    element: "土",
    symbol: "大きな山",
    type: "どっしり山タイプ",
    title: "どっしり構えてみんなを守る山の妖精",
    nameCall: "おおやま",
    oneLine: "決めるまでに時間はかかっても、一度決めたことはほとんど曲げない人です。",
    desc: "大きな山のように動じにくい気質。ゆっくり慎重に決めるけれど、決めたらぶれない安定感が持ち味です。まわりが安心できる存在になりやすい一方、たまには肩の力を抜いてみてくださいね。",
  },
  己: {
    code: "gi",
    kana: "つちのと",
    element: "土",
    symbol: "畑の土",
    type: "そだてる畑タイプ",
    title: "なにごとも育てる畑の妖精",
    nameCall: "はたけ",
    oneLine: "人のお世話でいそがしくて、自分のごはんはあとまわしになりがちな人です。",
    desc: "畑の土のように、あたたかく何かを育てる気質。人の面倒を自然に見てしまい、気づけば自分が後回しになりがちなタイプです。自分のためにも、ゆっくり休む時間を用意してあげてくださいね。",
  },
  庚: {
    code: "gyeong",
    kana: "かのえ",
    element: "金",
    symbol: "原石と鉄",
    type: "ストレートな刃タイプ",
    title: "何度も打たれて強くなる鉄の妖精",
    nameCall: "かねてつ",
    oneLine: "見た目はクールでも、義理人情はだれよりも熱い人です。",
    desc: "原石から鍛えられて強くなる鉄の気質。まっすぐで白黒つけるのが早く、決断力があるタイプです。ぶっきらぼうに見えても、大切な人を守るときの熱さは人一倍です。",
  },
  辛: {
    code: "sin",
    kana: "かのと",
    element: "金",
    symbol: "宝石",
    type: "きらめく宝石タイプ",
    title: "みがくほど輝く宝石の妖精",
    nameCall: "ほうせき",
    oneLine: "人のひとことを長く大切にしまう人です。傷ついた言葉も、ほめ言葉も。",
    desc: "宝石のように繊細で、美しいものを愛する気質。感受性が豊かで、ひとことや小さな表情をよく覚えています。そのぶん傷つきやすいところを、やさしくいたわってあげてくださいね。",
  },
  壬: {
    code: "im",
    kana: "みずのえ",
    element: "水",
    symbol: "大きな海と川",
    type: "おおらかな海タイプ",
    title: "深く広く流れつづける海の妖精",
    nameCall: "おおうみ",
    oneLine: "頭の中では、計画が同時にいくつも動いている人です。",
    desc: "大きな海や川のように、スケールが大きく自由な気質。興味の向くほうへぐんぐん進めるタイプで、まわりから見るとつかみどころがないと思われることも。その自在さが魅力です。",
  },
  癸: {
    code: "gye",
    kana: "みずのと",
    element: "水",
    symbol: "しずくと雨",
    type: "しずかな雨タイプ",
    title: "静かにしみこんでいくしずくの妖精",
    nameCall: "しずく",
    oneLine: "自分だけの世界がしっかりあって、そこに入れるのはひとにぎりの人たちです。",
    desc: "しずくや雨のように、やさしく静かにしみこむ気質。ひとりの時間を大切にしていて、心を開く相手はほんの少しのタイプです。じっくり信頼を育てていくタイプです。",
  },
};

export const ELEMENT_INFO = {
  木: {
    code: "mok",
    kana: "もく",
    color: "みどり",
    hex: "#4f9d69",
    prop: "新芽",
    propKana: "めばえ",
    namePart: "めばえ",
    propLine: "足りない木の気を補うために、小さな新芽の鉢を抱いて生まれてきた妖精です。",
    propTip: "小さな新芽は、はじまりの合図。今日は新しいことをひとつ試してみて。",
  },
  火: {
    code: "hwa",
    kana: "か",
    color: "あか・オレンジ",
    hex: "#ef8a4b",
    prop: "灯り",
    propKana: "あかり",
    namePart: "あかり",
    propLine: "足りない火の気を補うために、あたたかな灯りを手に生まれてきた妖精です。",
    propTip: "灯りは、あなたの心を明るく照らすお守り。夜は早めに電気を落として、ゆっくり休んで。",
  },
  土: {
    code: "to",
    kana: "ど",
    color: "きいろ・ベージュ",
    hex: "#d9ad55",
    prop: "苔と花の台座",
    propKana: "こけとはなのだいざ",
    namePart: "はぐくみ",
    propLine: "足りない土の気を補うために、苔と花でかざった台座の上に立って生まれてきた妖精です。",
    propTip: "苔と花の台座は、足もとを整えるお守り。机の上やバッグの中を少し整えてみて。",
  },
  金: {
    code: "geum",
    kana: "ごん",
    color: "しろ・ゴールド",
    hex: "#c9a766",
    prop: "真珠のしずく",
    propKana: "しんじゅのしずく",
    namePart: "しんじゅ",
    propLine: "足りない金の気を補うために、光る真珠のしずくを手に生まれてきた妖精です。",
    propTip: "真珠のしずくは、あなたの輝きを思い出すお守り。鏡の前で笑顔をひとつ確認してみて。",
  },
  水: {
    code: "su",
    kana: "すい",
    color: "あお・くろ",
    hex: "#3f6fb5",
    prop: "水滴",
    propKana: "みずたま",
    namePart: "みずたま",
    propLine: "足りない水の気を補うために、澄んだ水のしずくを抱いて生まれてきた妖精です。",
    propTip: "水滴は、気持ちを流してくれるお守り。水を一杯ゆっくり飲んで、深呼吸してみて。",
  },
};

export const GENDER_LABEL = { female: "月の妖精", male: "太陽の妖精" };
export const VARIANT_LABEL = { classic: "やさしい姿", fresh: "きらめき姿" };
export const VARIANT_SUB = { classic: "しずかな姿", fresh: "きらめき姿" };

export function fairyName(dayStem, lackElement) {
  const s = STEM_INFO[dayStem];
  const e = ELEMENT_INFO[lackElement];
  if (!s || !e) return "妖精";
  return `${s.nameCall}の${e.namePart}`;
}

export function fairySlug(dayStem, lackElement) {
  return `${STEM_INFO[dayStem].code}-${ELEMENT_INFO[lackElement].code}`;
}

// 配信パス（GitHub Pages のプロジェクトサイト /unmei-yousei/ でも動くよう import.meta.url から求める）
export const BASE_PATH = new URL("../../", import.meta.url).pathname.replace(/\/+$/, "");
export function sitePath(path) {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

export function fairyImageUrl(gender, dayStem, lackElement, variant) {
  const slug = fairySlug(dayStem, lackElement);
  let dir = "fairies";
  if (gender === "male") dir = variant === "classic" ? "fairies-male-classic" : "fairies-male";
  else dir = variant === "classic" ? "fairies-classic" : "fairies";
  return sitePath(`/assets/${dir}/${slug}.webp`);
}

export function stemLabel(dayStem) {
  const s = STEM_INFO[dayStem];
  return `${s.kana}・${s.symbol}`;
}

export function lackLabel(lackElement) {
  const e = ELEMENT_INFO[lackElement];
  return `${e.kana}・${e.prop}`;
}
