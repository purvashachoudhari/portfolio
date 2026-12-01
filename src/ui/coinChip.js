import * as THREE from "three";
import { camera, canvas } from "../scene/renderer.js";
import { ui } from "../state.js";

/* CoinChip: the small glass chip beside a collected coin (src/scene/coins.js): its value in amber, then its label
   (hud.css .coin-chip). Decorative (aria-hidden): the station's banner card stays the accessible source of the data.
   showCoinChip(coin, anchor): pops a chip in beside anchor (a world position, followed every frame, so it rises with
   the coin), holds HOLD_MS, then floats up and fades. One at a time: a new one sends the previous one out at once.
   placeCoinChips(): every frame after render, from the island loop: puts each chip GAP px right of its anchor on
   screen, centred on it vertically, flipped to the left if it would run off the right edge, kept inside the screen.
   Off while a page covers the island. */
const IN_MS = 200, HOLD_MS = 1200, OUT_MS = 300, GAP = 10, EDGE = 8;
const chips = [];   // the showing one last; any before it are on their way out
const v = new THREE.Vector3();

function out(chip) {
  if (chip.leaving) return;
  chip.leaving = true; clearTimeout(chip.timer);
  chip.el.classList.add("is-out");
  setTimeout(() => { chip.el.remove(); chips.splice(chips.indexOf(chip), 1); }, OUT_MS);
}

export function showCoinChip({ value, label }, anchor) {
  chips.forEach(out);
  const el = document.createElement("div");
  el.className = "coin-chip";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<span class="coin-chip-body glass-dark"><span class="coin-chip-value"></span><span class="coin-chip-label"></span></span>`;
  el.querySelector(".coin-chip-value").textContent = value;
  el.querySelector(".coin-chip-label").textContent = label;
  document.body.appendChild(el);
  const chip = { el, anchor, leaving: false, timer: 0 };
  chips.push(chip);
  place(chip);
  requestAnimationFrame(() => el.classList.add("is-in"));
  chip.timer = setTimeout(() => out(chip), IN_MS + HOLD_MS);
}

function place(chip) {
  const r = canvas.getBoundingClientRect();
  v.copy(chip.anchor).project(camera);
  const hidden = v.z > 1 || ui.page;   // behind the camera, or a page is over the island
  chip.el.style.visibility = hidden ? "hidden" : "";
  if (hidden) return;
  const x = r.left + ((v.x + 1) / 2) * r.width, y = r.top + ((1 - v.y) / 2) * r.height;
  const w = chip.el.offsetWidth, h = chip.el.offsetHeight;
  const flip = x + GAP + w > window.innerWidth - EDGE;
  chip.el.classList.toggle("is-flipped", flip);
  const left = Math.max(EDGE, Math.min(window.innerWidth - EDGE - w, flip ? x - GAP - w : x + GAP));
  const top = Math.max(EDGE, Math.min(window.innerHeight - EDGE - h, y - h / 2));
  chip.el.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0)`;
}

export function placeCoinChips() { chips.forEach(place); }
