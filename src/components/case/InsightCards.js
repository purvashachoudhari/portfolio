import { esc } from "../../ui/html.js";
import { reduce } from "../../motion.js";
import "./InsightCards.css";

/* InsightCards: numbered research insight cards in one row (Figma "Card row", 3236:35437), not interactive.
   items: [{ source, title, text }]; the number (01, 02…) comes from the order.
   Scroll-in (initInsightCards): tied to scroll progress, not time. As the row comes up the page each card slides in from
   SHIFT px to the right while fading in, card 1 first, each STAGGER of the progress after the one before; all are in
   place by the time the row's top is DONE_AT of the way up the viewport. Scrolling back up plays it in reverse.
   As a swipe row (the row under 900 px wide, InsightCards.css): only the first card slides in. Reduced motion: no movement, the cards are just there.
   Each card's progress is its --in (0 → 1); without the script it stays at 1, so the cards always show. */
const SHIFT = 120;        // px to the right at the start
const DONE_AT = 0.6;      // the row's top this share of the viewport up from the bottom = fully in
const STAGGER = 0.1;      // each card starts this share of the progress after the one before

export const insightCards = (items) => `<div class="ic-wrap"><ol class="ic" style="--ic-shift:${SHIFT}px">${items.map((i, n) => `<li class="ic-card">
    <p class="ic-num" aria-hidden="true">${String(n + 1).padStart(2, "0")}</p>
    <p class="ic-source">${esc(i.source)}</p>
    <h4 class="ic-title">${esc(i.title)}</h4>
    <p class="ic-text">${esc(i.text)}</p>
  </li>`).join("")}</ol></div>`;

const ease = (t) => 1 - (1 - t) ** 3;   // ease-out
const clamp01 = (v) => Math.min(1, Math.max(0, v));

function playRow(row, scroller) {
  const cards = [...row.children];
  const span = 1 - STAGGER * (cards.length - 1);   // each card's share of the progress
  let raf = 0;
  const update = () => {
    raf = 0;
    const view = scroller.getBoundingClientRect();
    const top = row.getBoundingClientRect().top - view.top;
    const p = clamp01((view.height - top) / (view.height * DONE_AT));   // 0 = row top at the bottom edge, 1 = DONE_AT up
    const swipe = getComputedStyle(row).display === "flex";   // the swipe-row layout (InsightCards.css)
    cards.forEach((c, i) => {
      const local = swipe ? (i ? 1 : p) : clamp01((p - i * STAGGER) / span);
      c.style.setProperty("--in", ease(local).toFixed(3));
    });
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
  /* listen to scrolling only while the row is near the screen; when it leaves, settle it at the end it left by */
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { scroller.addEventListener("scroll", queue, { passive: true }); queue(); }
    else { scroller.removeEventListener("scroll", queue); update(); }
  }, { root: scroller, rootMargin: "0px 0px 20% 0px" });
  io.observe(row);
  addEventListener("resize", queue);
  update();
  return () => { io.disconnect(); scroller.removeEventListener("scroll", queue); removeEventListener("resize", queue); cancelAnimationFrame(raf); };
}

/* arms every insight row on the page; returns the clean-up */
export function initInsightCards(page, scroller) {
  if (reduce || !("IntersectionObserver" in window)) return () => {};
  const stops = [...page.querySelectorAll(".ic")].map((row) => playRow(row, scroller));
  return () => stops.forEach((f) => f());
}
