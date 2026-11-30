import * as THREE from "three";
import { CSS3DRenderer, CSS3DObject } from "three/addons/renderers/CSS3DRenderer.js";
import { $, fmt, PI } from "../utils.js";
import { camera, canvas } from "../scene/renderer.js";
import { L, lap } from "../scene/course.js";
import { stations } from "../scene/race/stations.js";
import { run, ui } from "../state.js";
import { reduce } from "../motion.js";
import { esc, arrowNE } from "./html.js";
import { openSection } from "./actions.js";

let moved = false;
export function hideStartHints() { if (moved) return; moved = true; $("start").classList.add("gone"); }

/* ---------- gate pills ("View Work →" etc.): real HTML buttons hung in 3D under each banner (CSS3DRenderer) ----------
   Each gate gets two faces, front and back like its banner, in the banner's plane, centred under it with a small gap
   (they're narrower than the banner, so never reach the posts, and float well clear of the path).
   They grow in with the runner's distance along the path to that gate: hidden far away, fading in at 60% size,
   easing up to full size close by, and back down again as she runs on (reduced motion: no scaling, fade only).
   Only the facing face of the nearest gate (run.activeStation) can be clicked or focused; the rest are inert. */
const css = new CSS3DRenderer();
css.domElement.className = "gate-layer";
canvas.after(css.domElement);
const cssScene = new THREE.Scene();

const PX = 0.34 / 84;            // world metres per CSS px: the 84px-tall pill (drawn at 2x for crispness) is 0.34 m tall
const H_PX = 84, GAP = 0.14;     // pill height (CSS px) and the gap under the banner (m)
const FAR = 28, SHOWN = 20;      // |distance| (m): beyond FAR hidden; it fades in from FAR to SHOWN, at 60% size
const NEAR = 13, FULL = 5;       // from NEAR to FULL it eases up from 60% to 100%
const smooth = (from, to, x) => { const t = Math.min(1, Math.max(0, (from - x) / (from - to))); return t * t * (3 - 2 * t); };

const gates = stations.filter((st) => st.style !== "standee").map((st) => {
  /* an anchor that copies the (static) gate's place and heading; local +z faces the oncoming runner, like the banner */
  const anchor = new THREE.Group();
  anchor.position.copy(st.board.position); anchor.rotation.copy(st.board.rotation);
  cssScene.add(anchor);
  const faces = [1, -1].map((side) => {
    const el = document.createElement("button");
    el.type = "button"; el.className = "gate-pill"; el.setAttribute("aria-label", `View ${st.label}`);
    el.innerHTML = `<span>View ${esc(st.label)}</span><span class="gate-arrow" aria-hidden="true">→</span>`;
    el.addEventListener("click", () => openSection(st.key, el));
    const obj = new CSS3DObject(el);
    obj.position.z = side * 0.01; if (side < 0) obj.rotation.y = PI;
    obj.visible = false; el.inert = true; el.style.pointerEvents = "none";
    anchor.add(obj);
    return { el, obj, live: false, op: "" };
  });
  return { st, anchor, faces, o: 0 };
});

/* ---------- each standee's data card + CTA pill ("View work →", "Download ↓"…): HTML in 3D (CSS3DObject) ----------
   Content per station: rows and cta in src/content/stations.js. Only the nearest standee ahead shows its card.
   In the pole banner's base plane and turn (an anchor that follows the banner's place, turn and avatar scale; the card
   never ripples with the cloth), its top level with the banner's top. The CSS3D box is a clip frame starting at the
   banner's free edge, so the card slides out from behind it; it stops CARD_GAP clear of that edge. Every card is drawn at one scale (a 560 px card = 1.68 avatar
   heights), so the type is the same size on every sign; a card with longer rows is a little wider. It's measured once
   it's in the page (and again when fonts load); if the button's bottom would come down to her head, it all moves up.
   Out as soon as she has started running (moved: her first scroll / key that moves her, see hideStartHints) while the
   standee is ahead of her and on screen; back behind the board once she's passed it; out again if she runs back to it.
   The pill is focusable and clickable only while the card is out. Styles: hud.css (.standee-*) */
const PASSED = -1;                   // metres: "passed" once the standee is 1 m behind her
const PAD_R = 40, PAD_B = 40;        // CSS px of room for the shadows, right of and below the card (inside the clip frame)
const CARD_GAP = 40;                 // CSS px between the board's edge and the card once out (0.12 avatar heights at the card's scale; hud.css --standee-gap)
const CARD_W = 560;                  // CSS px: a card this wide is ui.width (1.68 avatar heights) in the world
/* one row, one line: the amber value, then its label. With href the whole row is a link (the label then its ↗ arrow;
   anything but mailto opens in a new tab) */
const newTab = (href) => (href.startsWith("mailto:") ? "" : ' target="_blank" rel="noopener noreferrer"');
const row = (r) => {
  const cells = `<span class="standee-num">${esc(r.value)}</span><span class="standee-txt"><span class="standee-label">${esc(r.label)}</span>${r.href ? arrowNE("standee-arrow") : ""}</span>`;
  if (!r.href) return cells;
  return `<a class="standee-row standee-link" href="${esc(r.href)}"${r.ariaLabel ? ` aria-label="${esc(r.ariaLabel)}"` : ""}${newTab(r.href)}>${cells}</a>`;
};
/* the CTA pill: a link when it has an href (a page, or the resume to download), else a button that opens the section */
const pill = ({ label, arrow, href, download }) => {
  const inner = `<span>${esc(label)}</span><span aria-hidden="true">${esc(arrow)}</span>`;
  if (!href) return `<button class="standee-pill glass-dark" type="button">${inner}</button>`;
  return `<a class="standee-pill glass-dark" href="${esc(href)}"${download ? " download" : ""}>${inner}</a>`;
};
const ndc = new THREE.Vector3();
const standees = stations.filter((st) => st.style === "standee").map((st) => {
  const anchor = new THREE.Group(); cssScene.add(anchor);
  const clip = document.createElement("div"); clip.className = "standee-clip";
  clip.innerHTML = `<div class="standee-slide">
    <div class="standee-card glass-dark" role="group" aria-label="${esc(st.label)} highlights">${st.rows.map((r, i) => `${i ? '<hr class="standee-div">' : ""}${row(r)}`).join("")}</div>
    ${pill(st.cta)}
  </div>`;
  const obj = new CSS3DObject(clip);
  clip.inert = true; clip.style.pointerEvents = "none";        // after CSS3DObject, which sets it to auto; only the pill and link rows take clicks (hud.css)
  anchor.add(obj);
  const btn = clip.querySelector(".standee-pill");             // a link pill is handled by the router (or downloads)
  if (!st.cta.href) btn.addEventListener("click", () => openSection(st.key, btn));
  return { st, anchor, obj, clip, btn, slide: clip.querySelector(".standee-slide"), card: clip.querySelector(".standee-card"), near: false, laidOut: -1 };
});
/* once the box is in the page (CSS3DRenderer adds it on its first render): scale it so the card is ui.width wide,
   size the clip frame to the card + pill, and place it (CSS3DObject centres the box on its position) */
function layOut(sd) {
  const u = sd.st.ui, w = sd.slide.offsetWidth, h = sd.slide.offsetHeight;
  if (!w || !h) return;
  const k = u.width / CARD_W;                                  // board units per CSS px
  const boxW = CARD_GAP + w + PAD_R, boxH = h + PAD_B;
  sd.clip.style.width = `${boxW}px`; sd.clip.style.height = `${boxH}px`;
  const top = Math.max(u.top, u.minBottom + h * k);
  sd.obj.scale.setScalar(k);
  sd.obj.position.set(u.edge + (boxW * k) / 2, top - (boxH * k) / 2, u.z);
  sd.laidOut = u.v;
}
document.fonts?.ready.then(() => standees.forEach((sd) => (sd.laidOut = -1)));

let activeEl = null, lastT = performance.now();
const camLocal = new THREE.Vector3();
/* the pill the Enter key clicks (src/controls/input.js) */
export const activePill = () => activeEl;

export function updatePill() {
  const now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  const phone = window.innerWidth <= 768, base = PX * (phone ? 0.85 : 1);
  activeEl = null;
  /* which standees could show their card: not yet passed, front to the camera, on screen (once out, a card stays until
     she passes it, so it doesn't flicker at the screen edge). Of those, only the nearest one ahead does */
  let pick = null, pickD = Infinity;
  for (const sd of standees) {
    if (sd.laidOut !== sd.st.ui.v && sd.clip.isConnected) layOut(sd);   // again whenever the shared board size changes
    sd.st.board.matrixWorld.decompose(sd.anchor.position, sd.anchor.quaternion, sd.anchor.scale);   // the board's place, turn and avatar scale
    let d = lap(sd.st.s - run.s); if (d > L / 2) d -= L;
    sd.anchor.updateMatrixWorld(); sd.anchor.worldToLocal(camLocal.copy(camera.position));
    const ahead = d > PASSED && camLocal.z > 0;
    let onScreen = sd.near;
    if (!sd.near && ahead) { ndc.set(0, sd.st.ui.mid, 0).applyMatrix4(sd.st.board.matrixWorld).project(camera);   /* the banner's middle (board units: avatar heights) */ onScreen = ndc.z < 1 && Math.abs(ndc.x) < 1 && Math.abs(ndc.y) < 1.2; }
    if (!ui.modal && moved && ahead && onScreen && d < pickD) { pick = sd; pickD = d; }
  }
  for (const sd of standees) {
    const near = sd === pick;
    if (near !== sd.near) { sd.near = near; sd.clip.classList.toggle("near", near); sd.clip.inert = !near; }
    if (near && sd.st === run.activeStation) activeEl = sd.btn;
  }
  for (const g of gates) {
    let d = lap(g.st.s - run.s); if (d > L / 2) d -= L;       // signed distance along the loop: + ahead, − behind
    const ad = Math.abs(d);
    const want = ui.modal ? 0 : smooth(FAR, SHOWN, ad);
    g.o += (want - g.o) * Math.min(1, dt * 10);               // eased, so the Contact pop-up opening / closing never pops it
    if (Math.abs(g.o - want) < 0.002) g.o = want;
    const k = reduce ? 1 : 0.6 + 0.4 * smooth(NEAR, FULL, ad);
    const scale = base * k;
    /* the top edge stays put just under the banner while it grows */
    const y = g.st.anchorY - GAP - (H_PX * scale) / 2;
    /* which face the camera sees */
    g.anchor.worldToLocal(camLocal.copy(camera.position));
    const front = camLocal.z >= 0;
    const live = g.st === run.activeStation && g.o > 0.5;
    g.faces.forEach((f, i) => {
      const facing = (i === 0) === front, on = facing && g.o > 0.005;
      f.obj.visible = on;
      if (!on) { if (f.live) { f.live = false; f.el.inert = true; f.el.style.pointerEvents = "none"; } return; }
      f.obj.position.y = y; f.obj.scale.setScalar(scale);
      const op = g.o.toFixed(3);
      if (op !== f.op) { f.op = op; f.el.style.opacity = op; }
      const canUse = live && facing;
      if (canUse !== f.live) { f.live = canUse; f.el.inert = !canUse; f.el.style.pointerEvents = canUse ? "auto" : "none"; }
      if (canUse) activeEl = f.el;
    });
  }
}
/* drawn right after the WebGL frame, with the same camera */
export function renderPills() {
  const w = window.innerWidth, h = window.innerHeight, sz = css.getSize();
  if (sz.width !== w || sz.height !== h) css.setSize(w, h);
  css.render(cssScene, camera);
}

/* lap counter: two-digit number, a quick flip up (next lap) or down (back a lap) */
const lapNum = $("lapNum"); let shownLap = 1;
export function updateLap(n) {
  if (n === shownLap) return;
  const dir = n > shownLap ? "up" : "down"; shownLap = n;
  lapNum.textContent = String(n).padStart(2, "0");
  lapNum.classList.remove("up", "down"); void lapNum.offsetWidth; lapNum.classList.add(dir);
}

/* race watch */
const els = { dist: $("dist"), pace: $("pace"), time: $("time") }, last = {};
const put = (k, v, apply) => { if (last[k] !== v) { last[k] = v; apply(v); } };
export function updateHUD(s, speed, raceTime) {
  put("dist", `${((s / L) * 10).toFixed(1)} km`, (v) => (els.dist.textContent = v));
  put("pace", speed > 0.3 ? (() => { const sec = 200 + 130 * (6 / Math.max(speed, 1)); return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`; })() : "00:00", (v) => (els.pace.textContent = v));   // mm:ss per km
  put("time", fmt(raceTime), (v) => (els.time.textContent = v));
}
