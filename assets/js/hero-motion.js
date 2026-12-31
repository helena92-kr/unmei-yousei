// ヒーロー背景モーション（壬水の妖精ループ動画 + 真珠のきらめき）
// - 動画が再生できたら .hero-bg に is-video-ready を付けてポスター画像からクロスフェード
// - prefers-reduced-motion: reduce のときは自動再生を止め、ポスター画像のままにする（アクセシビリティ）

const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

function applyReduced(bg, reduced) {
  const video = bg.querySelector(".hero-bg-video");
  if (!video) return;
  const sources = video.querySelectorAll("source");
  if (reduced) {
    bg.classList.remove("is-video-ready");
    video.pause();
    video.removeAttribute("autoplay");
    sources.forEach((s) => {
      if (s.getAttribute("src")) {
        s.dataset.src = s.getAttribute("src");
        s.removeAttribute("src");
      }
    });
    if (video.getAttribute("src")) {
      video.dataset.src = video.getAttribute("src");
      video.removeAttribute("src");
    }
    video.load();
    return;
  }
  let restored = false;
  sources.forEach((s) => {
    if (!s.getAttribute("src") && s.dataset.src) {
      s.setAttribute("src", s.dataset.src);
      restored = true;
    }
  });
  if (video.dataset.src && !video.getAttribute("src")) {
    video.setAttribute("src", video.dataset.src);
    restored = true;
  }
  const mark = () => bg.classList.add("is-video-ready");
  if (restored) {
    video.load();
    video.addEventListener("loadeddata", mark, { once: true });
  }
  if (video.readyState >= 2) mark();
  video.addEventListener("playing", mark, { once: true });
  const p = video.play();
  if (p && typeof p.catch === "function") p.catch(() => {});
}

function init() {
  const bgs = document.querySelectorAll(".hero-bg");
  if (!bgs.length) return;
  bgs.forEach((bg) => applyReduced(bg, mq.matches));
  const onChange = (e) => bgs.forEach((bg) => applyReduced(bg, e.matches));
  if (typeof mq.addEventListener === "function") mq.addEventListener("change", onChange);
  else if (typeof mq.addListener === "function") mq.addListener(onChange);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
else init();
