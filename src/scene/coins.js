import * as THREE from "three";
import { scene } from "./renderer.js";
import { L, LANE, at, faceFwd } from "./course.js";
import { stations } from "./race/stations.js";
import { COIN_LAYOUT } from "../content/coins.js";
import { reduce } from "../motion.js";
import { introActive } from "../runner/camera.js";
import { coinCollected, lapStarted } from "../ui/coinMessage.js";

/* COINS: gold coins in the runner's lane all round the lap (layout: src/content/coins.js), loaded by src/island.js only
   with COINS_ENABLED. Each sits at a track distance s (the same s the runner follows), `spacing` apart, none within
   `clear` m of a station flag. One InstancedMesh draws them all (one geometry, one set of materials: the cylinder's side
   is the rim, its caps the faces). Idle: a turn every 1.6 s and a small bob, set each frame from the island loop.
   Collect: as her s passes a coin forward, it is hidden in the instanced mesh and a pooled single coin plays the pop
   (up 0.5 m, ×1.3, a fast spin, fading over POP_MS). Collected coins stay collected (running back doesn't restore them)
   until a new lap starts, then they all come back. The messages: src/ui/coinMessage.js.
   Arrival: none show (or can be collected) while the intro camera flies in (camera.js introActive, the same state that
   hands scroll to the runner). Once it has landed they pop in as a wave along the track ahead of her, nearest first
   (APPEAR_MS each, STAGGER_MS apart, over WAVE_M of track); the rest appear at once.
   Reduced motion: still coins, they simply fade in (there is no intro then), and the collect is only a fade. */
const R = 0.35, THICK = 0.06, BOB = 0.04, TURN_S = 1.6, BOB_S = 2;
const POP_MS = 350, POP_UP = 0.5, POP_SCALE = 0.3, POP_SPIN = 3, POOL = 6;
const APPEAR_MS = 250, STAGGER_MS = 40, WAVE_M = 45, FADE_MS = 300;

const wrap = (d) => ((((d + L / 2) % L) + L) % L) - L / 2;   // signed distance round the loop
const slots = [];
for (let s = COIN_LAYOUT.spacing; s < L - COIN_LAYOUT.spacing / 2; s += COIN_LAYOUT.spacing)
  if (stations.every((st) => Math.abs(wrap(s - st.s)) > COIN_LAYOUT.clear)) slots.push(s);

const geo = new THREE.CylinderGeometry(R, R, THICK, 40).rotateX(Math.PI / 2);   // stood on its edge, faces forward
const face = new THREE.MeshStandardMaterial({ color: "#F2B035", emissive: "#FFE082", emissiveIntensity: 0.22, metalness: 0.55, roughness: 0.32 });
const rim = new THREE.MeshStandardMaterial({ color: "#B9770E", emissive: "#B9770E", emissiveIntensity: 0.15, metalness: 0.6, roughness: 0.4 });
const MATS = [rim, face, face];

const coins = slots.map((s, i) => { const q = at(s); return { s, x: q.x + q.ox * LANE, z: q.z + q.oz * LANE, yaw: faceFwd(q), phase: (i % 7) * 0.23, taken: false }; });
const mesh = new THREE.InstancedMesh(geo, MATS, coins.length);
mesh.castShadow = true;
mesh.frustumCulled = false;   // its bounds are one coin's; the coins are spread round the whole loop
scene.add(mesh);

/* the pops: a few single coins with their own see-through materials, reused in turn */
const pool = Array.from({ length: POOL }, () => {
  const m = new THREE.Mesh(geo, MATS.map((x) => Object.assign(x.clone(), { transparent: true })));
  m.visible = false; scene.add(m);
  return { m, at: -1, yaw: 0 };
});
let nextPop = 0;
function pop(c, now) {
  const p = pool[nextPop]; nextPop = (nextPop + 1) % POOL;
  p.at = now; p.yaw = c.yaw; p.m.visible = true;
  p.m.position.set(c.x, COIN_LAYOUT.height, c.z);
}

const o = new THREE.Object3D(), easeOut = (u) => 1 - (1 - u) ** 3;
const easeOutBack = (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;   // 0 → 1 with a small overshoot
let maxLap = 0, lapCount = 0;

/* the arrival, once the camera has landed: each coin's delay, nearest first along the track ahead of her */
let shownAt = -1;   // ms the coins started to appear; -1 = still waiting for the camera
const delay = new Float32Array(coins.length);
mesh.visible = false;
function arrive(s, now) {
  shownAt = now; mesh.visible = true;
  const here = ((s % L) + L) % L;
  coins.map((c, i) => ({ i, d: (((c.s - here) % L) + L) % L })).filter((a) => a.d <= WAVE_M)
    .sort((a, b) => a.d - b.d).forEach((a, n) => (delay[a.i] = n * STAGGER_MS));
  if (reduce) MATS.forEach((m) => { m.transparent = true; m.opacity = 0; m.needsUpdate = true; });
}
/* how far coin i has appeared: 0 → 1 (with the overshoot); reduced motion: all at once, the materials fade instead */
const appear = (i, now) => (reduce ? 1 : easeOutBack(Math.min(1, Math.max(0, (now - shownAt - delay[i]) / APPEAR_MS))));
function fadeIn(now) {
  if (!reduce || !MATS[0].transparent) return;
  const u = Math.min(1, (now - shownAt) / FADE_MS);
  MATS.forEach((m) => { m.opacity = u; if (u === 1) { m.transparent = false; m.needsUpdate = true; } });
}

/* every frame, from the island loop: t = the loop's clock (s), prevS → s = how far she moved this frame */
export function updateCoins(t, prevS, s) {
  const now = t * 1000;
  if (shownAt < 0) { if (introActive()) return; arrive(s, now); }   // nothing until the camera has landed
  fadeIn(now);
  /* passed going forward this frame; a long scroll jump can cross a lap line, so walk it lap by lap */
  if (s > prevS) {
    for (let k = Math.floor(prevS / L); k <= Math.floor(s / L); k++) {
      if (k > maxLap) { maxLap = k; lapCount = 0; coins.forEach((c) => (c.taken = false)); lapStarted(); }
      for (const c of coins) {
        const abs = k * L + c.s;
        if (!c.taken && prevS < abs && abs <= s) { c.taken = true; lapCount++; pop(c, now); coinCollected(lapCount, coins.length); }
      }
    }
  }
  /* the waiting coins spin and bob; collected ones are scaled to nothing */
  const spin = reduce ? 0 : (t / TURN_S) * 2 * Math.PI;
  coins.forEach((c, i) => {
    const a = c.taken ? 0 : appear(i, now);
    if (a <= 0) o.scale.setScalar(0);
    else {
      o.scale.setScalar(a);
      o.position.set(c.x, COIN_LAYOUT.height + (reduce ? 0 : Math.sin(((t + c.phase) / BOB_S) * 2 * Math.PI) * BOB), c.z);
      o.rotation.set(0, c.yaw + spin + c.phase, 0);
    }
    o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  /* the pops */
  for (const p of pool) {
    if (p.at < 0) continue;
    const u = Math.min(1, (now - p.at) / POP_MS), e = easeOut(u);
    if (!reduce) {
      p.m.position.y = COIN_LAYOUT.height + POP_UP * e;
      p.m.scale.setScalar(1 + POP_SCALE * e);
      p.m.rotation.y = p.yaw + POP_SPIN * 2 * Math.PI * e;
    }
    p.m.material.forEach((m) => (m.opacity = 1 - u));
    if (u === 1) { p.at = -1; p.m.visible = false; p.m.scale.setScalar(1); }
  }
}
