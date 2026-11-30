import { esc } from "../../ui/html.js";
import { reduce } from "../../motion.js";
import "./ArrivalRow.css";

/* ArrivalRow: an optional group title, then a row of cards side by side, equal widths and heights, each in a fixed slot
   (a faint dashed outline, seen only while the slot is empty). Any card markup goes in: the research insight cards
   (InsightCards.js), the Task cards (src/ui/case/blocks.js).
   arrivalRow({ title, arrival, cards: [html, …], slotRadius })   slotRadius: the cards' corner radius (default 20px)

   arrival: "sequential" (initArrivalRows) — the cards arrive one by one as the page scrolls:
     wide row (pin mode, ArrivalRow.css): the block pins under the page header, --case-sticky-gap below it (with the
       side menu), for STEP_VH of the screen's height per card. Card i arrives over its own slice of that scroll
       (i/n → (i+1)/n): it slides in from just past the screen's right edge into its slot, fading in, easing out as it
       lands, and stays there. Then the block lets go and the page carries on. Scrolling back up sends them back out,
       the last one first.
     narrow row (stack mode, under 900 px wide): no pin; the cards stack and each slides up and fades in as it comes
       into view, one after another.
   No arrival, reduced motion, or no script: the cards just sit in their row. */
const STEP_VH = 0.6;   // pinned scroll per card, as a share of the screen's height

export const arrivalRow = ({ title, arrival, cards, slotRadius }) =>
  `<div class="ar-pin"${arrival ? ` data-arrival="${esc(arrival)}"` : ""}${slotRadius ? ` style="--ar-r:${esc(slotRadius)}"` : ""}><div class="ar-stick">
  ${title ? `<h3 class="cs-group-title">${esc(title)}</h3>` : ""}
  <ol class="ar-row" style="--ar-n:${cards.length}">${cards.map((c) => `<li class="ar-slot">${c}</li>`).join("")}</ol>
</div></div>`;

const easeOut = (t) => 1 - (1 - t) ** 3;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const mode = (row) => getComputedStyle(row).getPropertyValue("--ar-mode").trim();   // "pin" or "stack" (ArrivalRow.css)
const cardsOf = (pin) => [...pin.querySelectorAll(".ar-slot")].map((s) => s.firstElementChild);

/* wide row: pinned, the cards slide in one by one, each over its own slice of the pinned scroll */
function arrivePinned(pin, scroller) {
  const stick = pin.querySelector(".ar-stick"), slots = [...pin.querySelectorAll(".ar-slot")], cards = cardsOf(pin);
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
    const p = clamp01(into / travel) * cards.length;   // 0 → n: card i arrives while p goes i → i + 1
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
  const cards = cardsOf(pin);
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
  const row = pin.querySelector(".ar-row");
  let current = null, now = "", raf = 0;
  /* the layout follows the block's width (a container query), so switch when it changes */
  const sync = () => {
    const m = mode(row);
    if (m !== now) { current?.stop(); now = m; current = (m === "stack" ? arriveStacked : arrivePinned)(pin, scroller); }
    else current.measure();
  };
  const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); });
  ro.observe(scroller); ro.observe(row);
  sync();
  return () => { ro.disconnect(); cancelAnimationFrame(raf); current?.stop(); };
}

/* arms every row with arrival: "sequential" on the page; returns the clean-up */
export function initArrivalRows(page, scroller) {
  if (reduce || !("IntersectionObserver" in window) || !("ResizeObserver" in window)) return () => {};
  const stops = [...page.querySelectorAll('.ar-pin[data-arrival="sequential"]')].map((pin) => arrive(pin, scroller));
  return () => stops.forEach((f) => f());
}
