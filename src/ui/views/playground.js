import { PLAYGROUND_PAGE, CATEGORIES, PLAYGROUND } from "../../content/playground.js";
import { esc } from "../html.js";
import { navigate } from "../../router.js";

/* /playground (Figma "Playground — Gallery grid + filters", 3084:12533): filter pills + a project count, then a masonry
   grid of tiles (4 columns on laptops, 3 on tablets, 2 on phones, 20px gaps). Each tile goes in the shortest column, so
   the columns stay even; tiles are absolutely placed, so a filter change can glide the ones that stay to their new
   places (FLIP-style) while the others fade out. Tiles rise in softly as they scroll into view.
   Content: src/content/playground.js. Styles: .pg in src/styles/page.css */

const RM = matchMedia("(prefers-reduced-motion: reduce)");
const GAP = 20, OUT_MS = 250, STAGGER = 70, FIRST_DELAY = 150;
const colsFor = () => (matchMedia("(min-width: 1025px)").matches ? 4 : matchMedia("(min-width: 769px)").matches ? 3 : 2);
const ratio = (r) => { const [w, h] = String(r || "1:1").split(":").map(Number); return w > 0 && h > 0 ? w / h : 1; };
const count = (n) => `${n} ${n === 1 ? "project" : "projects"}`;

function mediaHTML(m, title) {
  if (m?.type === "video" && m.src)
    return `<video class="pg-media" src="${esc(m.src)}"${m.poster ? ` poster="${esc(m.poster)}"` : ""} muted loop playsinline preload="metadata" aria-hidden="true"></video>`;
  if (m?.src) return `<img class="pg-media" src="${esc(m.src)}" alt="${esc(m.alt || title)}" loading="lazy" decoding="async">`;
  return `<span class="pg-media pg-ph"><span class="pg-ph-label">Image / video</span></span>`;
}
function tileHTML(p, i) {
  const cat = CATEGORIES[p.category] || { tag: p.category || "" };
  return `<li class="pg-cell" data-i="${i}" data-cat="${esc(p.category)}">
    <div class="pg-reveal">
      <button class="pg-tile" type="button" aria-label="${esc(p.title)}${cat.label ? `, ${esc(cat.label)}` : ""}">
        ${mediaHTML(p.media, p.title)}
        <span class="pg-scrim" aria-hidden="true"></span>
        <span class="pg-cap" aria-hidden="true"><span class="pg-name">${esc(p.title)}</span>${cat.tag ? `<span class="pg-tag">${esc(cat.tag)}</span>` : ""}</span>
      </button>
    </div>
  </li>`;
}

/* a click: the item's href for now (a lightbox for media can hook in here later) */
function openItem(p) {
  if (!p.href) return;
  if (/^https?:/.test(p.href)) window.open(p.href, "_blank", "noopener,noreferrer");
  else navigate(p.href);
}

function mount(page) {
  const root = page.querySelector(".pg"), grid = root.querySelector(".pg-grid"), countEl = root.querySelector(".pg-count");
  const filters = [...root.querySelectorAll(".pg-filter")];
  const cells = [...grid.querySelectorAll(".pg-cell")];
  const pos = new Map();            // cell → { x, y } of its current place (reading order for the reveal stagger)
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let filter = "all", first = true;

  /* ---------- the masonry: every shown tile into the shortest column, left to right on ties ---------- */
  function layout(animate) {
    const W = grid.clientWidth;
    if (!W) return;
    const cols = colsFor(), cw = (W - GAP * (cols - 1)) / cols, colH = new Array(cols).fill(0);
    grid.classList.toggle("pg-static", !animate);
    for (const c of cells) {
      if (c.hidden || c.classList.contains("is-out")) continue;
      let k = 0; for (let j = 1; j < cols; j++) if (colH[j] < colH[k] - 0.5) k = j;
      const h = cw / ratio(PLAYGROUND[+c.dataset.i].ratio), x = k * (cw + GAP), y = colH[k];
      c.style.width = `${cw}px`; c.style.height = `${h}px`; c.style.transform = `translate(${x}px,${y}px)`;
      pos.set(c, { x, y });
      colH[k] += h + GAP;
    }
    grid.style.height = `${Math.max(0, Math.max(...colH) - GAP)}px`;
    if (!animate) { void grid.offsetHeight; grid.classList.remove("pg-static"); }
  }

  /* ---------- filtering: the others fade out, the ones that stay glide to their new places, newcomers fade in ---------- */
  function apply(f) {
    if (f === filter) return;
    filter = f;
    filters.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === f)));
    const animate = !RM.matches;
    const incoming = [];
    let shown = 0;
    for (const c of cells) {
      const match = f === "all" || c.dataset.cat === f;
      if (match) {
        shown++;
        if (c.hidden || c.classList.contains("is-out")) {
          c.classList.remove("is-out"); c.hidden = false;
          if (animate) { c.classList.add("is-new", "is-entering"); incoming.push(c); }
        }
      } else if (!c.hidden && !c.classList.contains("is-out")) {
        if (animate) { c.classList.add("is-out"); later(() => { if (c.classList.contains("is-out")) { c.hidden = true; c.classList.remove("is-out"); } }, OUT_MS); }
        else c.hidden = true;
      }
    }
    countEl.textContent = count(shown);
    layout(animate);
    if (incoming.length) {
      void grid.offsetHeight;                                     // newcomers start in place (no glide), then fade in
      requestAnimationFrame(() => incoming.forEach((c) => c.classList.remove("is-new", "is-entering")));
    }
  }
  filters.forEach((b) => b.addEventListener("click", () => apply(b.dataset.f)));
  grid.addEventListener("click", (e) => { const c = e.target.closest(".pg-cell"); if (c) openItem(PLAYGROUND[+c.dataset.i]); });

  /* ---------- scroll reveal: once each, ~15% into the viewport; tiles that arrive together stagger in reading order ---------- */
  const reveal = new IntersectionObserver((entries) => {
    const now = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    if (!now.length) return;
    now.sort((a, b) => (pos.get(a)?.y ?? 0) - (pos.get(b)?.y ?? 0) || (pos.get(a)?.x ?? 0) - (pos.get(b)?.x ?? 0));
    const base = first ? FIRST_DELAY : 0; first = false;          // the first ones wait for the filter row's fade
    now.forEach((c, i) => {
      reveal.unobserve(c);
      const r = c.firstElementChild;
      r.style.transitionDelay = RM.matches ? "0ms" : `${base + i * STAGGER}ms`;
      r.classList.add("is-in");
      later(() => (r.style.transitionDelay = ""), 1000 + base + i * STAGGER);
    });
  }, { rootMargin: "0px 0px -15% 0px", threshold: 0 });
  cells.forEach((c) => reveal.observe(c));

  /* ---------- videos play only while on screen (and not with reduced motion) ---------- */
  const vids = [...grid.querySelectorAll("video")];
  const playIO = new IntersectionObserver((entries) => entries.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting && !RM.matches) v.play().catch(() => {}); else v.pause();
  }), { threshold: 0.25 });
  vids.forEach((v) => playIO.observe(v));

  const ro = new ResizeObserver(() => layout(false));
  ro.observe(grid);
  layout(false);

  return () => {
    reveal.disconnect(); playIO.disconnect(); ro.disconnect();
    timers.forEach(clearTimeout); timers.clear();
    vids.forEach((v) => v.pause());
  };
}

export default () => ({
  title: PLAYGROUND_PAGE.title,
  bg: "#FFFFFF",
  html: `<section class="pg" aria-label="${esc(PLAYGROUND_PAGE.title)}">
    <div class="pg-bar">
      <div class="pg-filters" role="group" aria-label="Filter projects">
        <button class="pg-filter" type="button" data-f="all" aria-pressed="true">All</button>
        ${Object.entries(CATEGORIES).map(([k, c]) => `<button class="pg-filter" type="button" data-f="${esc(k)}" aria-pressed="false">${esc(c.label)}</button>`).join("")}
      </div>
      <p class="pg-count" aria-live="polite">${count(PLAYGROUND.length)}</p>
    </div>
    <ul class="pg-grid">${PLAYGROUND.map(tileHTML).join("")}</ul>
  </section>`,
  mount
});
