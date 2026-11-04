import * as THREE from "three";
import { $, fmt } from "../utils.js";
import { camera } from "../scene/renderer.js";
import { L, lap } from "../scene/course.js";
import { stations } from "../scene/race/stations.js";
import { run } from "../state.js";
import { sheet, openSection } from "./sheet.js";

/* course bar = lap progress, one marker per gate; clicking runs forward to that gate */
const rail = $("rail");
const marks = stations.map((st) => ({ label: st.label.toUpperCase(), s: st.s, color: st.color }));
marks.forEach((m) => {
  const b = document.createElement("button"); b.type = "button"; b.style.left = (m.s / L) * 100 + "%"; b.style.setProperty("--c", m.color);
  b.setAttribute("aria-label", `Run to ${m.label}`);
  b.innerHTML = `<i></i><span>${m.label}</span>`; b.addEventListener("click", () => { run.target = null; run.auto = run.s + lap(m.s - run.s); }); rail.appendChild(b); m.btn = b;
});

let moved = false;
export function hideStartHints() { if (moved) return; moved = true; $("start").classList.add("gone"); }

/* "View X ↵" pill, pinned to the active station */
/* positioned with a transform only, and the DOM is touched only when something changes,
   so showing the pill or switching station never costs a layout pass mid-run */
const pill = $("view"), pillLabel = $("viewLabel"), proj = new THREE.Vector3();
let pillShown = false, pillText = "", pillPos = "";
/* the pill never rides up under the hero text or the dock: below them whenever it's horizontally in line
   (their boxes are measured on load, resize and font load, not per frame) */
const topEls = [document.querySelector(".hero"), document.querySelector(".dock")]; let topRects = [];
const measureTop = () => { topRects = topEls.map((el) => el.getBoundingClientRect()); };
measureTop(); window.addEventListener("resize", measureTop); document.fonts?.ready.then(measureTop);
const pillMinY = (x) => topRects.reduce((m, r) => (x + 80 > r.left && x - 80 < r.right ? Math.max(m, Math.round(r.bottom + 12)) : m), 140);
function showPill(on) { if (on !== pillShown) { pillShown = on; pill.classList.toggle("show", on); } }
export function updatePill() {
  const st = run.activeStation;
  if (st && !sheet.open) {
    proj.copy(st.board.position).setY(st.anchorY).project(camera);
    if (proj.z < 1 && Math.abs(proj.x) < 1.2) {
      const text = `View ${st.label}`;
      if (text !== pillText) { pillText = text; pillLabel.textContent = text; }
      const x = Math.round(Math.min(window.innerWidth - 90, Math.max(90, ((proj.x + 1) / 2) * window.innerWidth)));
      /* the pill sits just under the banner */
      const y = Math.round(Math.max(pillMinY(x), ((1 - proj.y) / 2) * window.innerHeight + (st.below ? 8 : 0)));
      const pos = `translate3d(${x}px,${y}px,0) translate(-50%,${st.below ? "0" : "-100%"})`;
      if (pos !== pillPos) { pillPos = pos; pill.style.transform = pos; }
      showPill(true);
    } else showPill(false);
  } else showPill(false);
}
pill.addEventListener("click", () => run.activeStation && openSection(run.activeStation.key));

/* lap counter: two-digit number, a quick flip up (next lap) or down (back a lap) */
const lapNum = $("lapNum"); let shownLap = 1;
export function updateLap(n) {
  if (n === shownLap) return;
  const dir = n > shownLap ? "up" : "down"; shownLap = n;
  lapNum.textContent = String(n).padStart(2, "0");
  lapNum.classList.remove("up", "down"); void lapNum.offsetWidth; lapNum.classList.add(dir);
}

/* section buttons: "you are here" highlight on the section whose gate she's approaching */
const sectionBtns = [...document.querySelectorAll(".sections [data-open]")];
function markHere(key) { sectionBtns.forEach((b) => { const on = b.dataset.open === key; b.classList.toggle("here", on); if (on) b.setAttribute("aria-current", "location"); else b.removeAttribute("aria-current"); }); }

/* race watch + course bar */
const els = { dist: $("dist"), pace: $("pace"), time: $("time"), fill: $("fill"), me: $("me") }, last = {};
const put = (k, v, apply) => { if (last[k] !== v) { last[k] = v; apply(v); } };
export function updateHUD(s, speed, raceTime) {
  put("dist", `${((s / L) * 10).toFixed(1)} km`, (v) => (els.dist.textContent = v));
  put("pace", speed > 0.3 ? (() => { const sec = 200 + 130 * (6 / Math.max(speed, 1)); return `${Math.floor(sec / 60)}'${String(Math.floor(sec % 60)).padStart(2, "0")}"`; })() : "–'––\"", (v) => (els.pace.textContent = v));
  put("time", fmt(raceTime), (v) => (els.time.textContent = v));
  put("here", run.activeStation ? run.activeStation.key : null, markHere);
  const p = ((lap(s) / L) * 100).toFixed(2);
  put("p", p, (v) => { els.fill.style.width = v + "%"; els.me.style.left = v + "%"; });
  const at = lap(s), next = marks.find((m) => m.s > at + 0.5) || marks[0];
  marks.forEach((m) => {
    const done = at >= m.s - 0.5, isNext = m === next;
    if (m.done !== done) { m.done = done; m.btn.classList.toggle("done", done); }
    if (m.isNext !== isNext) { m.isNext = isNext; m.btn.classList.toggle("next", isNext); }
  });
}
