// 多言語版ギャラリーのライトボックス（日本語版 gallery.js と同じ動き、ボタン文字だけ言語別）。

const LABELS = {
  ko: { close: "닫기", prev: "← 이전", next: "다음 →" },
  en: { close: "Close", prev: "← Prev", next: "Next →" },
  "zh-tw": { close: "關閉", prev: "← 上一張", next: "下一張 →" },
};

function setupGallery() {
  const triggers = Array.from(document.querySelectorAll("[data-gallery-index]"));
  if (!triggers.length) return;
  const labels = LABELS[document.documentElement.dataset.lang] || LABELS.ko;

  let current = 0;
  let overlay = null;
  let lastFocus = null;

  function itemAt(index) {
    return triggers[(index + triggers.length) % triggers.length];
  }

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.className = "lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.hidden = true;
    overlay.innerHTML = `
      <div class="lightbox-top">
        <span class="lightbox-count" aria-live="polite"></span>
        <button type="button" class="lightbox-close" aria-label="${labels.close}">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <div class="lightbox-stage"><img alt="" /></div>
      <div class="lightbox-caption">
        <p class="lightbox-tag"></p>
        <h3 class="lightbox-name"></h3>
        <p class="lightbox-desc"></p>
      </div>
      <div class="lightbox-nav">
        <button type="button" class="lightbox-prev">${labels.prev}</button>
        <button type="button" class="lightbox-next">${labels.next}</button>
      </div>`;
    document.body.appendChild(overlay);

    overlay.querySelector(".lightbox-close").addEventListener("click", close);
    overlay.querySelector(".lightbox-prev").addEventListener("click", () => move(-1));
    overlay.querySelector(".lightbox-next").addEventListener("click", () => move(1));
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.classList.contains("lightbox-stage")) close();
    });
    return overlay;
  }

  function render() {
    const el = itemAt(current);
    overlay.querySelector(".lightbox-count").textContent = `${current + 1} / ${triggers.length}`;
    const img = overlay.querySelector(".lightbox-stage img");
    img.src = el.dataset.src;
    img.alt = el.dataset.name;
    overlay.querySelector(".lightbox-tag").textContent = el.dataset.tag || "";
    overlay.querySelector(".lightbox-name").textContent = el.dataset.name || "";
    overlay.querySelector(".lightbox-desc").textContent = el.dataset.desc || "";
  }

  function open(index, trigger) {
    ensureOverlay();
    lastFocus = trigger || null;
    current = index;
    render();
    overlay.hidden = false;
    document.body.classList.add("no-scroll");
    overlay.querySelector(".lightbox-close").focus();
  }

  function close() {
    overlay.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }

  function move(delta) {
    current = (current + delta + triggers.length) % triggers.length;
    render();
  }

  function onKey(e) {
    if (!overlay || overlay.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") move(-1);
    if (e.key === "ArrowRight") move(1);
  }
  window.addEventListener("keydown", onKey);

  triggers.forEach((el, index) => {
    const host = el.closest("[data-gallery]");
    el.addEventListener("click", () => {
      const scope = host ? Array.from(host.querySelectorAll("[data-gallery-index]")) : triggers;
      const localIndex = scope.indexOf(el);
      open(localIndex >= 0 ? localIndex : index, el);
    });
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupGallery);
else setupGallery();
