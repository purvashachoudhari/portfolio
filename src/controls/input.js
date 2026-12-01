import { canvas } from "../scene/renderer.js";
import { run, ui } from "../state.js";
import { openSection } from "../ui/actions.js";
import { activePill } from "../ui/hud.js";
import { introActive, skipIntro } from "../scene/runner/camera.js";
import { finishTyping } from "../ui/hero.js";

/* ---------- tuning: how far she moves for a given input ---------- */
/* metres per wheel/trackpad pixel (~3–4 mouse-wheel flicks or ~2 trackpad swipes per gate) */
export const SCROLL_METRES_PER_PIXEL = 0.022;
/* metres per pixel of finger swipe on touch screens */
export const TOUCH_METRES_PER_PIXEL = 0.033;
/* hold-to-run speeds for W/↑, Shift+W and S/↓ (m/s), scaled to the scroll pace */
export const RUN_SPEED = 3.3, SPRINT_SPEED = 6, BACK_SPEED = 2.5;

/* wheel, touch and keys → movement */
export const held = new Set();
/* scroll + swipe map straight to distance: down/up moves forward/back by the same amount.
   Gates never affect movement; the only limit is the per-frame speed cap in main.js. */
function nudge(metres) {
  run.auto = null;
  run.target = Math.max(0, (run.target ?? run.s) + metres);
}
/* during the intro fly-in, scroll, swipes and keys only skip it */
const skipping = (e) => { if (!introActive()) return false; skipIntro(); finishTyping(); if (e.cancelable && e.type !== "keydown") e.preventDefault(); return true; };
window.addEventListener("wheel", (e) => {
  if (ui.modal || ui.page || e.target.closest?.(".story")) return;   // a page, and the story pop-up, scroll themselves
  e.preventDefault();
  if (skipping(e)) return;
  const d = e.deltaY * (e.deltaMode === 1 ? 30 : 1);
  nudge(Math.max(-120, Math.min(120, d)) * SCROLL_METRES_PER_PIXEL);
}, { passive: false });
let ty = null;
canvas.addEventListener("touchstart", (e) => { if (introActive()) { skipIntro(); finishTyping(); ty = null; return; } ty = e.touches[0].clientY; }, { passive: true });
canvas.addEventListener("touchmove", (e) => { if (skipping(e) || ty === null) return; e.preventDefault(); const y = e.touches[0].clientY; nudge((ty - y) * TOUCH_METRES_PER_PIXEL); ty = y; }, { passive: false });
canvas.addEventListener("touchend", () => (ty = null));
document.addEventListener("keydown", (e) => {
  if (ui.modal || ui.page || skipping(e)) return;
  const k = e.key.toLowerCase();
  if (["w", "s", "arrowup", "arrowdown", "shift"].includes(k)) { held.add(k); if (k.startsWith("arrow")) e.preventDefault(); }
  if (k === "enter" && run.activeStation && !e.target.closest("button, a")) {
    /* the card's pill when it's out (so Enter does what a click does: open a page, download the resume), else the section */
    e.preventDefault(); const p = activePill(); if (p) p.click(); else openSection(run.activeStation.key);
  }
});
document.addEventListener("keyup", (e) => held.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => held.clear());
