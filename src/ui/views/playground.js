import { PLAYGROUND_PAGE, CATEGORIES, PLAYGROUND } from "../../content/playground.js";
import { esc } from "../html.js";
import { track } from "../../analytics.js";

/* /playground (Figma "Playground — Gallery grid + filters", 3084:12533): filter pills + a project count, then a masonry
   grid of cards (4 columns from 1200px, 3 from 900px, 2 from 600px, 1 on phones, 16px gaps). Each card goes in the shortest column, so
   the columns stay even; cards are absolutely placed, so a filter change can glide the ones that stay to their new
   places (FLIP-style) while the others fade out. Cards rise in softly as they scroll into view.
   Every card is its media's own shape (width / height from the content file, so the space is held before it loads),
   with its title and tag layered on its bottom edge over a soft gradient. A category with no items gets no pill. The pill in use is kept in the address (#build-diary).
   Content: src/content/playground.js. Styles: .pg in src/styles/page.css */

const RM = matchMedia("(prefers-reduced-motion: reduce)");
const GAP = 16, OUT_MS = 250, HOLD_MS = 1500, FADE_MS = 400, STAGGER = 70, FIRST_DELAY = 150;
const colsFor = () => (matchMedia("(min-width: 1200px)").matches ? 4 : matchMedia("(min-width: 900px)").matches ? 3 : matchMedia("(min-width: 600px)").matches ? 2 : 1);
const count = (n) => `${n} ${n === 1 ? "project" : "projects"}`;
const isVideo = (src) => /\.(mp4|webm|mov)$/i.test(src || "");
const has = (v) => typeof v === "string" && v.trim() !== "";
/* the categories that have items, in CATEGORIES order */
const TABS = Object.entries(CATEGORIES).filter(([k]) => PLAYGROUND.some((p) => p.category === k));

function mediaHTML(p) {
  const shape = `style="aspect-ratio:${+p.width || 4} / ${+p.height || 3}"`;
  const imgs = Array.isArray(p.images) ? p.images.filter(has) : [];
  if (imgs.length > 1)                                             /* a slideshow: only the first loads up front; the rest load one ahead of their turn */
    return `<span class="pg-media pg-slides" ${shape} role="img" aria-label="${esc(p.title)}">${imgs.map((src, n) =>
      `<img class="pg-slide${n ? "" : " is-on"}" ${n ? `data-src="${esc(src)}"` : `src="${esc(src)}" loading="lazy"`} alt="" width="${+p.width || ""}" height="${+p.height || ""}" decoding="async">`).join("")}</span>`;
  if (imgs.length) p = { ...p, media: imgs[0] };
  if (!has(p.media)) return `<span class="pg-media pg-ph" ${shape}><span class="pg-ph-label">Image / video</span></span>`;
  if (isVideo(p.media))
    return `<video class="pg-media" ${shape} src="${esc(p.media)}"${has(p.poster) ? ` poster="${esc(p.poster)}"` : ""} width="${+p.width || ""}" height="${+p.height || ""}" muted loop playsinline preload="metadata" aria-hidden="true"></video>`;
  return `<img class="pg-media" ${shape} src="${esc(p.media)}" alt="${esc(p.title)}" width="${+p.width || ""}" height="${+p.height || ""}" loading="lazy" decoding="async">`;
}
function tileHTML(p, i) {
  const cat = CATEGORIES[p.category] || { tag: p.category || "" };
  return `<li class="pg-cell" data-i="${i}" data-cat="${esc(p.category)}">
    <div class="pg-reveal">
      <figure class="pg-tile">
        ${mediaHTML(p)}
        <span class="pg-scrim" aria-hidden="true"></span>
        <figcaption class="pg-cap"><span class="pg-text"><span class="pg-name">${esc(p.title)}</span>${has(p.description) ? `<span class="pg-desc">${esc(p.description)}</span>` : ""}</span>${cat.tag ? `<span class="pg-tag">${esc(cat.tag)}</span>` : ""}</figcaption>
      </figure>
    </div>
  </li>`;
}

function mount(page) {
  const root = page.querySelector(".pg"), grid = root.querySelector(".pg-grid"), countEl = root.querySelector(".pg-count");
  const filters = [...root.querySelectorAll(".pg-filter")];
  const cells = [...grid.querySelectorAll(".pg-cell")];
  const pos = new Map();            // cell → { x, y } of its current place (reading order for the reveal stagger)
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let filter = "all", first = true;

  /* ---------- the masonry: every shown card into the shortest column, left to right on ties ----------
     widths are set first, then every height is read in one go (the media's own shape + the title under it) */
  function layout(animate) {
    const W = grid.clientWidth;
    if (!W) return;
    const cols = colsFor(), cw = (W - GAP * (cols - 1)) / cols, colH = new Array(cols).fill(0);
    grid.classList.toggle("pg-static", !animate);
    const shown = cells.filter((c) => !c.hidden && !c.classList.contains("is-out"));
    shown.forEach((c) => (c.style.width = `${cw}px`));
    const heights = shown.map((c) => c.firstElementChild.offsetHeight);
    shown.forEach((c, n) => {
      let k = 0; for (let j = 1; j < cols; j++) if (colH[j] < colH[k] - 0.5) k = j;
      const x = k * (cw + GAP), y = colH[k];
      c.style.transform = `translate(${x}px,${y}px)`;
      pos.set(c, { x, y });
      colH[k] += heights[n] + GAP;
    });
    grid.style.height = `${Math.max(0, Math.max(...colH) - GAP)}px`;
    if (!animate) { void grid.offsetHeight; grid.classList.remove("pg-static"); }
  }

  /* ---------- filtering: the others fade out, the ones that stay glide to their new places, newcomers fade in ---------- */
  function apply(f, animate = !RM.matches) {
    if (f === filter) return;
    filter = f;
    filters.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === f)));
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
  /* the address keeps the pill in use: /playground#build-diary (no hash = All); refresh and shared links open on it */
  const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); return filters.find((b) => b.dataset.slug === h)?.dataset.f || "all"; };
  const onHash = () => apply(fromHash());
  filters.forEach((b) => b.addEventListener("click", () => {
    apply(b.dataset.f);
    track("playground_tab", { tab: b.dataset.slug });
    history.replaceState(history.state, "", location.pathname + location.search + (b.dataset.f === "all" ? "" : `#${b.dataset.slug}`));
  }));
  window.addEventListener("hashchange", onHash);

  /* ---------- scroll reveal: once each, ~15% into the viewport; cards that arrive together stagger in reading order ---------- */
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

  /* ---------- slideshows (items with an "images" list): hold 1.5s, crossfade 0.4s, loop; only while on screen, never with reduced motion.
     The next image is loaded and decoded while the current one shows; if it isn't ready on time, the switch waits for it ---------- */
  const shows = [...grid.querySelectorAll(".pg-slides")].map((el) => ({ el, slides: [...el.querySelectorAll(".pg-slide")], i: 0, t: 0, on: false, gen: 0 }));
  const load = (img) => {
    if (!img.dataset.src) return img.complete ? Promise.resolve() : img.decode().catch(() => {});
    img.src = img.dataset.src; img.removeAttribute("data-src");
    return img.decode().catch(() => {});
  };
  const next = (s) => {
    const cur = s.slides[s.i], j = (s.i + 1) % s.slides.length, nxt = s.slides[j], gen = s.gen;
    load(nxt).then(() => {
      if (!s.on || gen !== s.gen) return;                          // paused (or paused and resumed) while it loaded
      s.slides.forEach((im) => im.classList.remove("is-top"));
      nxt.classList.add("is-on", "is-top");                       // the new one fades in on top of the old, which stays fully shown underneath
      later(() => { if (s.slides[s.i] !== cur) cur.classList.remove("is-on"); }, FADE_MS);
      s.i = j;
      load(s.slides[(j + 1) % s.slides.length]);
      s.t = setTimeout(() => next(s), FADE_MS + HOLD_MS);
    });
  };
  const play = (s) => { if (s.on || RM.matches) return; s.on = true; s.gen++; load(s.slides[(s.i + 1) % s.slides.length]); s.t = setTimeout(() => next(s), HOLD_MS); };
  const stop = (s) => { s.on = false; s.gen++; clearTimeout(s.t); };
  const showIO = new IntersectionObserver((entries) => entries.forEach((e) => {
    const s = shows.find((x) => x.el === e.target);
    if (e.isIntersecting && !e.target.closest(".pg-cell").hidden) play(s); else stop(s);
  }), { threshold: 0.25 });
  shows.forEach((s) => showIO.observe(s.el));

  const ro = new ResizeObserver(() => layout(false));
  ro.observe(grid);
  apply(fromHash(), false);
  layout(false);

  return () => {
    reveal.disconnect(); playIO.disconnect(); showIO.disconnect(); shows.forEach(stop); ro.disconnect();
    window.removeEventListener("hashchange", onHash);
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
        <button class="pg-filter" type="button" data-f="all" data-slug="all" aria-pressed="true">All</button>
        ${TABS.map(([k, c]) => `<button class="pg-filter" type="button" data-f="${esc(k)}" data-slug="${esc(c.slug)}" aria-pressed="false">${esc(c.label)}</button>`).join("")}
      </div>
      <p class="pg-count" aria-live="polite">${count(PLAYGROUND.length)}</p>
    </div>
    <ul class="pg-grid">${PLAYGROUND.map(tileHTML).join("")}</ul>
  </section>`,
  mount
});
