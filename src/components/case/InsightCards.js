import { esc } from "../../ui/html.js";
import { reduce } from "../../motion.js";
import "./InsightCards.css";

/* InsightCards: a titled row of numbered research insight cards (Figma "Card row", 3236:35437), not interactive.
   block: { title, arrival, items: [{ source, title: [line 1, line 2], text }] }. The number (01, 02…) comes from the
   order; each heading is always two lines (a <br> between its parts). Every card sits in a fixed slot (a faint dashed
   outline, so an empty slot shows where its card will land).

   arrival: "sequential" (initInsightCards) — the cards arrive one by one as the page scrolls:
     wide row (pin mode, InsightCards.css): the block pins under the page header, at the side menu's height, for
       STEP_VH of the screen's height per card. Card i arrives over its own quarter of that scroll (i/4 → (i+1)/4):
       it slides in from just past the screen's right edge into its slot, fading in, easing out as it lands, and stays
       there. Then the block lets go and the page carries on. Scrolling back up sends them back out, the last one first.
     narrow row (stack mode, under 900 px wide): no pin; the cards stack and each slides up and fades in as it comes
       into view, one after another.
   arrival "none", reduced motion, or no script: the cards just sit in their row. */
const STEP_VH = 0.6;   // pinned scroll per card, as a share of the screen's height

export const insightCards = (b) => `<div class="ic-pin"${b.arrival ? ` data-arrival="${esc(b.arrival)}"` : ""}><div class="ic-stick">
  ${b.title ? `<h3 class="cs-group-title">${esc(b.title)}</h3>` : ""}
  <ol class="ic">${b.items.map((i, n) => `<li class="ic-slot"><div class="ic-card">
    <p class="ic-num" aria-hidden="true">${String(n + 1).padStart(2, "0")}</p>
    <p class="ic-source">${esc(i.source)}</p>
    <h4 class="ic-title">${[].concat(i.title).map(esc).join("<br>")}</h4>
    <p class="ic-text">${esc(i.text)}</p>
  </div></li>`).join("")}</ol>
</div></div>`;

const easeOut = (t) => 1 - (1 - t) ** 3;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const mode = (row) => getComputedStyle(row).getPropertyValue("--ic-mode").trim();   // "pin" or "stack" (InsightCards.css)

/* wide row: pinned, the cards slide in one by one, each over its own slice of the pinned scroll */
function arrivePinned(pin, scroller) {
  const stick = pin.querySelector(".ic-stick"), row = pin.querySelector(".ic");
  const slots = [...row.children], cards = slots.map((s) => s.firstElementChild);
  let travel = 0, from = [], raf = 0;

  /* the slots never move, so they can be measured any time: each card starts just past the screen's right edge */
  const measure = () => {
    const right = scroller.getBoundingClientRect().right;
    from = slots.map((s) => Math.ceil(right - s.getBoundingClientRect().left));
    travel = scroller.clientHeight * STEP_VH * cards.length;
    pin.style.height = `${stick.offsetHeight + travel}px`;   // the pin lasts exactly the cards' scroll
    update();
  };
  const update = () => {
    raf = 0;
    const stuckAt = parseFloat(getComputedStyle(stick).top) || 0;
    const into = scroller.getBoundingClientRect().top + stuckAt - pin.getBoundingClientRect().top;   // px scrolled while pinned
    const p = clamp01(into / travel) * cards.length;   // 0 → 4: card i arrives while p goes i → i + 1
    cards.forEach((c, i) => {
      const t = easeOut(clamp01(p - i));
      c.style.transform = t === 1 ? "" : `translate3d(${(from[i] * (1 - t)).toFixed(1)}px,0,0)`;
      c.style.opacity = t === 1 ? "" : t.toFixed(3);
    });
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };

  pin.classList.add("is-pinned");
  /* follow the scroll only while the block is near the screen; when it leaves, settle at the end it left by */
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { scroller.addEventListener("scroll", queue, { passive: true }); queue(); }
    else { scroller.removeEventListener("scroll", queue); update(); }
  }, { root: scroller, rootMargin: "50% 0px" });
  io.observe(pin);
  measure();
  return {
    measure,
    stop() {
      io.disconnect(); scroller.removeEventListener("scroll", queue); cancelAnimationFrame(raf);
      pin.classList.remove("is-pinned"); pin.style.height = "";
      cards.forEach((c) => { c.style.transform = ""; c.style.opacity = ""; });
    }
  };
}

/* narrow row: stacked; each card slides up and fades in as it comes into view, a beat after the one before */
function arriveStacked(pin, scroller) {
  const cards = [...pin.querySelectorAll(".ic-card")];
  pin.classList.add("is-stacking");
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, n) => {
      e.target.style.transitionDelay = `${n * 120}ms`;   // several in view at once: still one after another
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { root: scroller, threshold: 0.25 });
  cards.forEach((c) => io.observe(c));
  return {
    measure() {},
    stop() { io.disconnect(); pin.classList.remove("is-stacking"); cards.forEach((c) => { c.classList.remove("is-in"); c.style.transitionDelay = ""; }); }
  };
}

function arrive(pin, scroller) {
  const row = pin.querySelector(".ic");
  let current = null, now = "";
  /* the layout follows the block's width (a container query), so switch when it changes */
  const sync = () => {
    const m = mode(row);
    if (m !== now) { current?.stop(); now = m; current = (m === "stack" ? arriveStacked : arrivePinned)(pin, scroller); }
    else current.measure();
  };
  let raf = 0;
  const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); });
  ro.observe(scroller); ro.observe(row);
  sync();
  return () => { ro.disconnect(); cancelAnimationFrame(raf); current?.stop(); };
}

/* arms every block with arrival: "sequential" on the page; returns the clean-up */
export function initInsightCards(page, scroller) {
  if (reduce || !("IntersectionObserver" in window) || !("ResizeObserver" in window)) return () => {};
  const stops = [...page.querySelectorAll('.ic-pin[data-arrival="sequential"]')].map((pin) => arrive(pin, scroller));
  return () => stops.forEach((f) => f());
}
