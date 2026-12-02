/* the 3D island: scene, runner, HUD and the animation loop. Loaded lazily by src/main.js (only on / or when Island
   is clicked from a page). It pauses its loop while a page covers it (ui.covered) and resumes where it was. */
import { PI } from "../utils.js";
import { renderer, scene, camera, syncSize } from "./renderer.js";
import { PAL, applySkyPalette, followRunner } from "./sky.js";
import { L, LANE, at, lap, faceFwd } from "./course.js";
import "./environment/promenade.js";
import { updateSea, setSeaPalette } from "./environment/sea.js";
import { updateShore } from "./environment/seawall.js";
import "./environment/park.js";
import { updateBoatsGulls } from "./environment/boatsGulls.js";
import { stations } from "./race/stations.js";
import { setGantriesNight } from "./race/gantries.js";
import { runner, avatar, driveAvatar } from "./runner/avatar.js";
import { updateCamera, skipIntro, releaseIntro } from "./runner/camera.js";
import { whenLoaded } from "./loading.js";
import { run, ui } from "../state.js";
import { held, RUN_SPEED, SPRINT_SPEED, BACK_SPEED } from "../controls/input.js";
import { sound, footstep, applause } from "../audio/sound.js";
import { updatePill, renderPills, updateHUD, hideStartHints } from "../ui/hud.js";
import { finishTyping } from "../ui/hero.js";
import { COINS_ENABLED, COMMENTS_ENABLED } from "../content/site.js";
import { initDock } from "../ui/dock.js";   // Sound/Night buttons are removed for now; see the call below

/* ---------- coins (src/scene/coins.js): only loaded with COINS_ENABLED (src/content/site.js); off, none of it is built ---------- */
let coins = null;
if (COINS_ENABLED) import("./coins.js").then((m) => (coins = m)).catch((e) => console.error(e));
/* the comment pill (src/ui/runComments.js): only loaded with COMMENTS_ENABLED */
let comments = null;
if (COMMENTS_ENABLED) import("../ui/runComments.js").then((m) => (comments = m)).catch((e) => console.error(e));

/* ---------- night run ---------- */
let night = false;
function applyPalette(isNight) {
  const P = isNight ? PAL.night : PAL.day;
  applySkyPalette(P, isNight); setSeaPalette(P, isNight);
  renderer.toneMappingExposure = P.exp;
  setGantriesNight(isNight);
  document.body.style.background = isNight ? "#151A3E" : "";
}
/* Sound/Night buttons are out of the UI for now (day mode, sound off). To bring them back, restore the #soundBtn/#nightBtn
   dock in index.html and its styles, then re-enable:
   initDock({ onNight: () => { night = !night; applyPalette(night); return night; } }); */
void initDock;

/* ---------- laps: the lap line is the start line (just after Contact); s never drops below 0, so never below lap 1 ---------- */
let lapNo = 1;
function lapDone() {
  if (sound.on) applause(1.4);
}

/* ---------- the animation loop ---------- */
let phase = 0, yawOff = 0, idleT = 0, last = performance.now(), lastStepIdx = 0, moveSpeed = 0, pausedMs = 0;
let running = true, pausedAt = 0;
function tick(now) {
  /* a page fully covers the island: stop the loop (its clock too, so it resumes exactly where it was) */
  if (ui.covered) { running = false; pausedAt = now; return; }
  if (ui.page) held.clear();   // a page is sliding over: no input reaches the runner
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = (now - pausedMs) / 1000;
  const fwd = held.has("w") || held.has("arrowup"), back = held.has("s") || held.has("arrowdown"), sprint = held.has("shift");
  if (fwd || back) run.auto = run.target = null;
  const prevS = run.s; let direct = false;
  if (ui.modal) { run.v *= 0.85; run.target = null; }
  else if (run.target !== null) {
    /* scroll/swipe: ease the visual position (~0.15 s), never overshooting, capped per frame */
    const d = run.target - run.s, step = Math.sign(d) * Math.min(Math.abs(d), Math.abs(d) * Math.min(1, dt / 0.05), 40 * dt);
    run.s += step; direct = true;
    run.v = dt > 0 ? (run.s - prevS) / dt : 0;
    if (Math.abs(run.target - run.s) < 0.01) { run.s = run.target; run.target = null; run.v = 0; }   // stop dead, no coasting
  }
  else if (run.auto !== null) { const d = run.auto - run.s; run.v = Math.max(-11, Math.min(11, d * 1.6)); if (Math.abs(d) < 0.2) { run.auto = null; run.v = 0; } }
  else if (fwd) run.v += ((sprint ? SPRINT_SPEED : RUN_SPEED) - run.v) * Math.min(1, dt * 2.2);
  else if (back) run.v += (-BACK_SPEED - run.v) * Math.min(1, dt * 2.2);
  else run.v *= Math.pow(0.93, dt * 60);
  run.v = Math.max(-11, Math.min(13, run.v));
  /* the loop has no end: s keeps counting up across laps (but not back past the start) */
  if (!direct) run.s = Math.max(0, run.s + run.v * dt);
  if (run.s <= 0 && run.v < 0) run.v = 0;
  /* the run cycle follows how fast she's really moving, so she stands still when input stops */
  moveSpeed += (Math.abs(run.s - prevS) / Math.max(dt, 1e-4) - moveSpeed) * Math.min(1, dt * 18);
  const { s, v } = run;
  if (Math.abs(v) > 0.3) hideStartHints();
  if (v > 0.3) run.raceTime += dt;

  syncSize();   // canvas size matches the screen before the camera is placed

  /* place + pose the runner */
  const q = at(s), speed = moveSpeed < 0.05 ? 0 : moveSpeed, amp = Math.min(1, speed / 3.5);
  runner.position.set(q.x + q.ox * LANE, 0, q.z + q.oz * LANE);
  idleT = speed < 0.25 ? idleT + dt : 0;
  /* standing at the start line (on load, after the intro, or back at the start) she faces the way to run, towards the next gate */
  const atStart = Math.min(lap(s), L - lap(s)) < 3;
  const turnAround = idleT > 1.4 && !ui.modal && !atStart;
  const wantOff = v < -0.3 ? PI : turnAround ? PI : 0;
  yawOff += (wantOff - yawOff) * Math.min(1, dt * (turnAround ? 3 : 8));
  runner.rotation.y = faceFwd(q) + yawOff;

  phase += speed * dt * 2.0;
  const waving = turnAround && Math.abs(yawOff - PI) < 0.35;
  if (avatar.ready) driveAvatar(dt, ui.modal ? 0 : speed, waving, 0, 0);
  if (sound.on && amp > 0.4) { const stepIdx = Math.floor(phase / PI); if (stepIdx !== lastStepIdx) { lastStepIdx = stepIdx; footstep(); } }

  updateCamera(dt, q, runner.position);
  followRunner(runner.position, camera.position);
  updateSea(t); updateShore(t);
  updateBoatsGulls(t, dt);

  /* coins round the lap, collected as she passes them */
  if (COINS_ENABLED) coins?.updateCoins(t, prevS, s);
  /* the comment for the stretch she's on */
  if (COMMENTS_ENABLED) comments?.updateComments(s);

  /* stations */
  run.activeStation = null; let best = 30;
  stations.forEach((st) => { let ahead = lap(st.s - s); if (ahead > L - 4) ahead -= L; if (ahead > -4 && ahead < best) { best = ahead; run.activeStation = st; } });

  updatePill();
  /* up a lap crossing the lap line forward, down a lap running back across it */
  const nowLap = Math.floor(s / L) + 1;
  if (nowLap !== lapNo) { if (nowLap > lapNo) lapDone(); lapNo = nowLap; }   // counted, not shown
  updateHUD(s, speed, run.raceTime);

  renderer.render(scene, camera);
  renderPills();   // the gate pills (HTML in 3D), same camera
  if (!revealed) { revealed = true; reveal(); resolveFirst(); }
  requestAnimationFrame(tick);
}
/* the first real frame (everything loaded, camera on its start shot) is on screen: fade the sky-blue loader out
   (LOADER_FADE_MS, html.is-loading in index.html), and only then let the intro camera move and the hero start typing */
const LOADER_FADE_MS = 400;
function reveal() {
  const html = document.documentElement, covered = html.classList.contains("is-loading");
  requestAnimationFrame(() => html.classList.remove("is-loading"));
  setTimeout(() => { releaseIntro(); document.dispatchEvent(new Event("scene:revealed")); }, covered ? LOADER_FADE_MS : 0);
}
let revealed = false, resolveFirst;
/* resolves once the first frame has been drawn */
export const firstFrame = new Promise((r) => (resolveFirst = r));
/* no frame (and no clock) until every file the scene needs is in: the first frame drawn is the finished scene */
whenLoaded().then(() => requestAnimationFrame((t) => { last = t; tick(t); }));

/* restart the loop after a page covered it; the paused time is skipped, so everything carries on from the same moment */
export function resume() {
  if (running) return;
  const now = performance.now();
  pausedMs += now - pausedAt; last = now; running = true;
  requestAnimationFrame(tick);
}
/* booted from a page (Island clicked): skip the long intro fly-in and finish the hero title at once */
export function skipIntroNow() { releaseIntro(); skipIntro(); finishTyping(); }
