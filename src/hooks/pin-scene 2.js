/* pinScene: the one scroll-pin engine of the case studies. A tall wrapper (pin) holds a sticky part (stick); the stick
   pins under the page header while the page scrolls through the wrapper, and the scroll inside it is turned into
   progress: 0 → steps. Used by the arriving card rows (ArrivalRow.js: card i slides in while progress goes i → i + 1)
   and the scroll-driven tabs (src/components/Tabs.js: progress i → i + 1 shows tab i).
   pinScene(pin, scroller, { stick, steps, hold, pinAt, beforeMeasure, onProgress })
     steps          how many steps the pinned scroll has; each is STEP_VH of the screen's height
     hold           extra pinned scroll after the last step, in steps (default 0: lets go right away)
     pinAt          "center" (default): the stick vertically centred under the page header, never closer than the gap;
                    "top": the gap below the header (headH + --case-sticky-gap), level with the side menu
     beforeMeasure  ({ headH, gap }) runs before the stick is measured (e.g. ArrivalRow's fit)
     onProgress(p)  on every scroll frame near the screen, and once each time it leaves, with p from 0 to steps
   Adds .is-pinned to pin (each component's CSS makes its stick sticky with it). Returns { measure, stop, scrollToStep }:
   scrollToStep(i) scrolls the page to the start of step i (just inside it), so a click and the scroll stay in sync. */
export const STEP_VH = 0.6;   // pinned scroll per step, as a share of the screen's height
const clamp01 = (v) => Math.min(1, Math.max(0, v));

export function pinScene(pin, scroller, { stick, steps, hold = 0, pinAt = "center", beforeMeasure, onProgress }) {
  let travel = 0, raf = 0;
  /* px scrolled while pinned (negative before the pin starts) */
  const into = () => scroller.getBoundingClientRect().top + (parseFloat(stick.style.top) || 0) - pin.getBoundingClientRect().top;
  const update = () => { raf = 0; onProgress(clamp01(into() / travel) * steps); };
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
  const measure = () => {
    const headH = scroller.querySelector(".shell-head")?.offsetHeight || 0;
    const gap = parseFloat(getComputedStyle(pin).getPropertyValue("--case-sticky-gap")) || 40;
    beforeMeasure?.({ headH, gap });
    const room = (scroller.clientHeight - headH - stick.offsetHeight) / 2;   // negative: it doesn't fit, so gap
    stick.style.top = `${headH + (pinAt === "top" ? gap : Math.max(gap, room))}px`;
    travel = scroller.clientHeight * STEP_VH * steps;
    pin.style.height = `${stick.offsetHeight + travel * (1 + hold / steps)}px`;
    update();
  };

  pin.classList.add("is-pinned");
  /* follow the scroll only while the scene is near the screen; when it leaves, settle at the end it left by */
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { scroller.addEventListener("scroll", queue, { passive: true }); queue(); }
    else { scroller.removeEventListener("scroll", queue); update(); }
  }, { root: scroller, rootMargin: "50% 0px" });
  io.observe(pin);
  measure();
  return {
    measure,
    scrollToStep(i) { scroller.scrollTo({ top: scroller.scrollTop + (i / steps) * travel + 1 - into(), behavior: "auto" }); },
    stop() {
      io.disconnect(); scroller.removeEventListener("scroll", queue); cancelAnimationFrame(raf);
      pin.classList.remove("is-pinned"); pin.style.height = ""; stick.style.top = "";
    }
  };
}
