import { PLAYGROUND_PAGE, SECTIONS, PLAYGROUND } from "../../content/playground.js";
import { esc } from "../html.js";
import { subheading } from "../case/parts.js";

/* /playground: one block per section (SECTIONS order), each the shared Subheading (accent bar + title) over a grid of
   cards (3 columns on laptops, 2 on tablets, 1 on phones). A section with no items isn't rendered.
   Videos are muted and loop, show their poster first and play only while on screen; images load lazily.
   Cards rise in softly as they scroll into view. Content: src/content/playground.js. Styles: .pg in src/styles/page.css */

const RM = matchMedia("(prefers-reduced-motion: reduce)");
const STAGGER = 70, FIRST_DELAY = 150;
const isVideo = (src) => /\.(mp4|webm|mov)$/i.test(src || "");
const has = (v) => typeof v === "string" && v.trim() !== "";

function mediaHTML(p) {
  if (!has(p.media)) return `<span class="pg-media pg-ph"><span class="pg-ph-label">Image / video</span></span>`;
  if (isVideo(p.media))
    return `<video class="pg-media" src="${esc(p.media)}"${has(p.poster) ? ` poster="${esc(p.poster)}"` : ""} muted loop playsinline preload="metadata" aria-hidden="true"></video>`;
  return `<img class="pg-media" src="${esc(p.media)}" alt="${esc(p.title)}" loading="lazy" decoding="async">`;
}
function cardHTML(p) {
  return `<li class="pg-cell"><div class="pg-reveal">
      <figure class="pg-tile">
        ${mediaHTML(p)}
        <span class="pg-scrim" aria-hidden="true"></span>
        <figcaption class="pg-cap"><span class="pg-name">${esc(p.title)}</span>${has(p.description) ? `<span class="pg-desc">${esc(p.description)}</span>` : ""}</figcaption>
      </figure>
    </div></li>`;
}
function sectionHTML(name) {
  const items = PLAYGROUND.filter((p) => p.section === name);
  if (!items.length) return "";
  return `<section class="pg-section" aria-label="${esc(name)}">${subheading(name)}<ul class="pg-grid">${items.map(cardHTML).join("")}</ul></section>`;
}

function mount(page) {
  const root = page.querySelector(".pg");
  const cells = [...root.querySelectorAll(".pg-cell")];
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let first = true;

  /* scroll reveal (once each, ~15% into the viewport); cards that arrive together stagger in reading order */
  const reveal = new IntersectionObserver((entries) => {
    const now = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    if (!now.length) return;
    now.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    const base = first ? FIRST_DELAY : 0; first = false;
    now.forEach((c, i) => {
      reveal.unobserve(c);
      const r = c.firstElementChild, d = RM.matches ? 0 : base + i * STAGGER;
      r.style.transitionDelay = `${d}ms`;
      r.classList.add("is-in");
      later(() => (r.style.transitionDelay = ""), 1000 + d);
    });
  }, { rootMargin: "0px 0px -15% 0px", threshold: 0 });
  cells.forEach((c) => reveal.observe(c));

  /* videos: landscape ones fit whole inside the card (no crop); each plays only while on screen (never with reduced motion) */
  const vids = [...root.querySelectorAll("video")];
  const shape = (v) => v.classList.toggle("is-wide", v.videoWidth > v.videoHeight);
  vids.forEach((v) => (v.readyState >= 1 ? shape(v) : v.addEventListener("loadedmetadata", () => shape(v), { once: true })));
  const playIO = new IntersectionObserver((entries) => entries.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting && !RM.matches) v.play().catch(() => {}); else v.pause();
  }), { threshold: 0.25 });
  vids.forEach((v) => playIO.observe(v));

  return () => {
    reveal.disconnect(); playIO.disconnect();
    timers.forEach(clearTimeout); timers.clear();
    vids.forEach((v) => v.pause());
  };
}

export default () => ({
  title: PLAYGROUND_PAGE.title,
  bg: "#FFFFFF",
  /* data-case gives the shared case type scale (Subheading: Archivo SemiBold 24, 20 on phones); .pg sets its colours */
  html: `<div class="pg" data-case="playground">${SECTIONS.map(sectionHTML).join("")}</div>`,
  mount
});
