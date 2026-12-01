import { esc } from "../../html.js";
import { reduce } from "../../../motion.js";
import { pinScene } from "./pinScene.js";
import "./arrivalRow.css";

/* ArrivalRow: what pins with the cards (head), then a row of cards side by side, equal widths and heights, each in a
   fixed slot (no placeholder: a slot waiting for its card is just empty space). Any card markup goes in: the research
   insight cards (insightCards.js), the Task cards (src/ui/case/blocks.js), the competitor cards (competitorAnalysis.js).
   arrivalRow({ head, section, arrival, pinAt, hold, narrow, cards: [html, …], slotRadius })
     head        markup above the row, pinned with it: a group title, or a whole section top (label, heading, lead)
     section     true when head is a section top (its spacing: arrivalRow.css .ar-stick--section)
     pinAt       where the pinned part sits under the page header (headH = the header, gap = --case-sticky-gap):
                   "center" (default): vertically centred in the space below the header, never closer than gap:
                               headH + max(gap, (screen − headH − pinned height) / 2)
                   "top":      gap below the header, level with the side menu
                 Measured by the script and kept up to date on resize.
     hold        extra pinned scroll after the last card lands, in card steps (default 0: lets go right away)
     narrow      what the narrow row does: "stack" (default, below) or "swipe" (no pin, no arrival: the cards sit in a
                 sideways-swipeable row, the next one peeking; arrivalRow.css .ar-pin--swipe)
     slotRadius  the cards' corner radius (default 20px)
   Fit: a head part marked data-ar-fit="<min px>" (e.g. the competitor board) gives up height, down to that minimum,
   when the pinned part would otherwise run past the bottom of the screen, so the cards are never cut off.

   arrival: "sequential" (initArrivalRows) — the cards arrive one by one as the page scrolls:
     wide row (pin mode, arrivalRow.css): the head and row pin under the page header (pinAt), as soon as they get
       there, for STEP_VH (pinScene.js) of the screen's height per card. Card i arrives over its own slice of that scroll
       (i/n → (i+1)/n): it slides in from just past the screen's right edge into its slot, fading in, easing out as it
       lands, and stays there. Then the block lets go and the page carries on. Scrolling back up sends them back out,
       the last one first.
     narrow row (stack mode, under 900 px wide): no pin; the cards stack and each slides up and fades in as it comes
       into view, one after another.
   No arrival, reduced motion, or no script: the cards just sit in their row. */

export const arrivalRow = ({ head = "", section = false, arrival, pinAt, hold, narrow, cards, slotRadius }) =>
  `<div class="ar-pin${narrow === "swipe" ? " ar-pin--swipe" : ""}"${arrival ? ` data-arrival="${esc(arrival)}"` : ""}${pinAt ? ` data-pin-at="${esc(pinAt)}"` : ""}${hold ? ` data-hold="${+hold}"` : ""}${slotRadius ? ` style="--ar-r:${esc(slotRadius)}"` : ""}><div class="ar-stick${section ? " ar-stick--section" : ""}">
  ${head}
  <ol class="ar-row" style="--ar-n:${cards.length}">${cards.map((c) => `<li class="ar-slot">${c}</li>`).join("")}</ol>
</div></div>`;

const easeOut = (t) => 1 - (1 - t) ** 3;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const mode = (row) => getComputedStyle(row).getPropertyValue("--ar-mode").trim();   // "pin", "stack" or "swipe" (arrivalRow.css)
const cardsOf = (pin) => [...pin.querySelectorAll(".ar-slot")].map((s) => s.firstElementChild);

/* wide row: pinned (pinScene.js), the cards slide in one by one, each over its own slice of the pinned scroll */
function arrivePinned(pin, scroller) {
  const stick = pin.querySelector(".ar-stick"), slots = [...pin.querySelectorAll(".ar-slot")], cards = cardsOf(pin);
  const fit = stick.querySelector("[data-ar-fit]");
  let from = [];
  const scene = pinScene(pin, scroller, {
    stick, steps: cards.length, hold: parseFloat(pin.dataset.hold) || 0, pinAt: pin.dataset.pinAt,
    /* fit: the pinned part must fit in screen − header − gap; the fit part shrinks (to its minimum) by the overflow.
       The slots never move, so they are measured here too: each card starts just past the screen's right edge */
    beforeMeasure: ({ headH, gap }) => {
      if (fit) {
        fit.style.height = "";
        const full = fit.offsetHeight, min = parseFloat(fit.dataset.arFit) || full;
        const over = stick.offsetHeight - (scroller.clientHeight - headH - gap);
        if (over > 0) fit.style.height = `${Math.max(min, full - over)}px`;
      }
      const right = scroller.getBoundingClientRect().right;
      from = slots.map((s) => Math.ceil(right - s.getBoundingClientRect().left));
    },
    onProgress: (p) => cards.forEach((c, i) => {   // card i arrives while p goes i → i + 1
      const t = easeOut(clamp01(p - i));
      c.style.transform = t === 1 ? "" : `translate3d(${(from[i] * (1 - t)).toFixed(1)}px,0,0)`;
      c.style.opacity = t === 1 ? "" : t.toFixed(3);
    })
  });
  return {
    measure: scene.measure,
    stop() {
      scene.stop(); if (fit) fit.style.height = "";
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

/* swipe row: nothing to run, the cards just sit in their sideways row */
const still = () => ({ measure() {}, stop() {} });

function arrive(pin, scroller) {
  const row = pin.querySelector(".ar-row");
  let current = null, now = "", raf = 0;
  /* the layout follows the block's width (a container query), so switch when it changes */
  const sync = () => {
    const m = mode(row);
    if (m !== now) { current?.stop(); now = m; current = (m === "stack" ? arriveStacked : m === "swipe" ? still : arrivePinned)(pin, scroller); }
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
