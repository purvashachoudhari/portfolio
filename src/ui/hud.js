import * as THREE from "three";
import { $, fmt } from "../utils.js";
import { camera } from "../scene/renderer.js";
import { L } from "../scene/course.js";
import { run } from "../state.js";
import { sheet, openSection } from "./sheet.js";

let moved = false;
export function hideStartHints() { if (moved) return; moved = true; $("start").classList.add("gone"); }

/* "View X ↵" pill, pinned to the active station */
/* positioned with a transform only, and the DOM is touched only when something changes,
   so showing the pill or switching station never costs a layout pass mid-run */
const pill = $("view"), pillLabel = $("viewLabel"), proj = new THREE.Vector3();
let pillShown = false, pillText = "", pillPos = "";
/* the pill never rides up under the hero text: below it whenever it's horizontally in line
   (their boxes are measured on load, resize and font load, not per frame) */
const topEls = [document.querySelector(".hero")]; let topRects = [];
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
pill.addEventListener("click", () => run.activeStation && openSection(run.activeStation.key, pill));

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
