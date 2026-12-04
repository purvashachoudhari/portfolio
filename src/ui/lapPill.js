import { run, ui } from "../state.js";
import { L } from "../scene/courseSize.js";

/* THE lap pill (EXPERIMENT, exp/chase-cam): the race watch (distance · pace · time, index.html .watch) on every page,
   one element that never leaves the screen between routes (hud.css places it: bottom right on the island, just above
   the bottom track strip on inner pages). One continuous run per visit:
     distance  run.s, her place on the island's loop (one lap = 10 km shown). The island adds to it as she runs; on inner
               pages every scroll adds to it, either way (a full page scroll ≈ PAGE_KM), so it never goes down there.
               Back on the island she carries on from there.
     time      one clock for the whole visit: it starts with her first step (island or page) and then keeps running,
               across pages, paused while the tab is hidden
     pace      from how fast she's going: the island's run speed, or on pages how fast the page is scrolled
   renderLap(s, speed)       the island draws it every frame (src/scene/island.js)
   startClock()              her first step (no-op after)
   mountLapPill(scroller)    inner pages (src/ui/shell.js): → { reset() on a route change, active(on) while a page is up } */
const KM_PER_LAP = 10;
const PAGE_KM = 0.4;        // km per full scroll of a page, top to bottom
const TICK_MS = 250;        // inner pages: the pill redraws this often (the clock, the pace easing off)
const PACE_EASE = 0.5;      // inner pages: the scroll speed decays by this factor per tick without a scroll

/* ---------- the clock ---------- */
let started = false, banked = 0, since = 0;
export function startClock() { if (!started) { started = true; since = performance.now(); } }
document.addEventListener("visibilitychange", () => {
  if (!started) return;
  if (document.hidden) banked += performance.now() - since; else since = performance.now();
});
const seconds = () => (banked + (started && !document.hidden ? performance.now() - since : 0)) / 1000;

/* ---------- drawing (only what changed) ---------- */
const $ = (id) => document.getElementById(id);
const els = { dist: $("dist"), pace: $("pace"), time: $("time") }, last = {};
const put = (k, v) => { if (last[k] !== v) { last[k] = v; els[k].textContent = v; } };
const mmss = (sec) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
export function renderLap(s, speed) {
  put("dist", `${((s / L) * KM_PER_LAP).toFixed(1)} km`);
  put("pace", speed > 0.3 ? mmss(200 + 130 * (6 / Math.max(speed, 1))) : "00:00");   // mm:ss per km
  put("time", mmss(seconds()));
}

/* ---------- inner pages: scrolling runs ---------- */
export function mountLapPill(scroller) {
  let lastTop = null, lastT = 0, speed = 0, moved = false, timer = 0;
  scroller.addEventListener("scroll", () => {
    const top = scroller.scrollTop, now = performance.now(), max = scroller.scrollHeight - scroller.clientHeight;
    if (lastTop !== null && max > 0 && top !== lastTop) {
      const ds = (Math.abs(top - lastTop) / max) * (PAGE_KM / KM_PER_LAP) * L;   // metres of her loop
      run.s += ds; startClock();
      speed = Math.max(speed * PACE_EASE, ds / Math.max(0.016, (now - lastT) / 1000)); moved = true;
    }
    lastTop = top; lastT = now;   // (the first event after a route change only sets where the page starts)
  }, { passive: true });
  const tick = () => {
    if (!moved) speed *= PACE_EASE;
    moved = false;
    renderLap(run.s, speed);
  };
  return {
    reset() { lastTop = null; speed = 0; },
    active(on) {
      clearInterval(timer); timer = 0;
      if (on && ui.page) { tick(); timer = setInterval(() => { if (!document.hidden) tick(); }, TICK_MS); }
    }
  };
}
