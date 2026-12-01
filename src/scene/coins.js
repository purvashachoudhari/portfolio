import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { renderer, scene } from "./renderer.js";
import { L, LANE, at, faceFwd } from "./course.js";
import { stations } from "./race/stations.js";
import { COIN_LAYOUT } from "../content/coins.js";
import { reduce } from "../motion.js";
import { introActive } from "../runner/camera.js";
import { coinCollected, lapStarted } from "../ui/coinMessage.js";

/* COINS: three gold coins in the runner's lane on every station's stretch (layout: src/content/coins.js), loaded by
   src/island.js only with COINS_ENABLED. Each sits at a track distance s (the same s the runner follows): the stretch
   runs from the previous station's flag to this one's; past `clearAfter` m after the one and short of `clearBefore` m
   before the other, the coins are spread evenly (3 coins: at 25%, 50% and 75% of what's left).
   The coin (built once, shared): a lathe-turned disc with a raised rim and a recessed face, a small raised star on
   both faces, gold with a darker rim (two material groups), metal lit by a small room reflection made once (the scene
   has no environment map of its own, kept low so the gold never washes out to white or sky), a low warm emissive so it
   stays gold in shade, and a faint warm glow behind it. No shadows.
   Arrival: none show (or can be collected) while the intro camera flies in (camera.js introActive, the same state that
   hands scroll to the runner); once it has landed they pop in as a wave along the track ahead of her, nearest first.
   Idle: a turn every TURN_S and a small bob, each coin on its own random phase, set every frame from the island loop
   (which stops with the tab hidden: requestAnimationFrame doesn't run then).
   Collect: as her s passes a coin forward it pops (up, ×1.3, a fast spin), a few gold sparkles burst from it, and it
   fades over POP_MS. Collected coins stay collected (running back doesn't restore them) until a new lap starts.
   The messages: src/ui/coinMessage.js. Reduced motion: still coins that simply fade in, and the collect is only a fade. */
const R = 0.4, HALF = 0.035, TURN_S = 1.8, BOB = 0.04, BOB_S = 2;
const POP_MS = 350, POP_UP = 0.5, POP_SCALE = 0.3, POP_SPIN = 3;
const APPEAR_MS = 250, STAGGER_MS = 40, WAVE_M = 45, FADE_MS = 300;
const SPARKS = 7, SPARK_MS = 450;

/* ---------- the stretches: by track distance, each from the previous flag to this one ---------- */
const { perStation, clearAfter, clearBefore, height: Y } = COIN_LAYOUT;
const lapPos = (s) => ((s % L) + L) % L;
const slots = stations.flatMap((st, k) => {
  const prev = stations[(k - 1 + stations.length) % stations.length].s;
  const from = prev + clearAfter, usable = lapPos(st.s - prev) - clearAfter - clearBefore;
  return Array.from({ length: perStation }, (_, i) => lapPos(from + (usable * (i + 1)) / (perStation + 1)));
});

/* ---------- the coin, built once ---------- */
/* half-profiles (radius, height), turned round the y axis: the face dips inside a raised rim with bevelled edges */
const turn = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 64).toNonIndexed();
const faceGeo = turn([[0, 0.022], [0.3, 0.022], [0.32, 0.03], [0.32, -0.03], [0.3, -0.022], [0, -0.022]]);
const rimGeo = turn([[0.32, 0.03], [0.34, HALF], [0.385, HALF], [R, 0.022], [R, -0.022], [0.385, -HALF], [0.34, -HALF], [0.32, -0.03]]);
/* the emboss: a five-point star, 0.006 m proud of each face */
const star = new THREE.Shape();
for (let i = 0; i < 10; i++) {
  const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.065 : 0.16;
  i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
}
const starTop = new THREE.ExtrudeGeometry(star, { depth: 0.006, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, 0.022, 0);
const starBottom = starTop.clone().rotateX(Math.PI);
const geo = mergeGeometries([mergeGeometries([faceGeo, starTop, starBottom]), rimGeo], true)
  .rotateX(Math.PI / 2);   // stood on its edge, faces forward; groups: 0 the faces, 1 the rim
[faceGeo, rimGeo, starTop, starBottom].forEach((g) => g.dispose());

/* gold: full metal, reflecting a small room environment (PMREM, made once and used only by the coins) */
const pmrem = new THREE.PMREMGenerator(renderer);
const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();
const gold = (color) => new THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness: 0.3, envMap, envMapIntensity: 0.55, emissive: "#6B4300", emissiveIntensity: 0.3 });
const MATS = [gold("#F5B82E"), gold("#C88A12")];   // the faces warm gold, the rim a deeper gold (not brown)

/* the glow: a soft additive dot behind each coin */
const glowTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,211,107,1)"); r.addColorStop(1, "rgba(255,211,107,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const glowMat = new THREE.SpriteMaterial({ map: glowTex, color: "#FFD36B", transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false });

const coins = slots.map((s) => {
  const q = at(s), group = new THREE.Group(), mesh = new THREE.Mesh(geo, MATS), glow = new THREE.Sprite(glowMat);
  glow.scale.setScalar(R * 3.2); glow.renderOrder = -1;
  group.add(glow, mesh);
  group.position.set(q.x + q.ox * LANE, Y, q.z + q.oz * LANE);
  group.visible = false;
  scene.add(group);
  return { s, group, mesh, glow, yaw: faceFwd(q), phase: Math.random() * TURN_S, taken: false, popAt: -1, mats: null };
});

/* a collected coin fades on its own copies of the materials (made once per coin, the first time it pops) */
const fadeMats = (c) => (c.mats ??= [...MATS, glowMat].map((m) => Object.assign(m.clone(), { transparent: true })));

/* ---------- the sparkles: one small points system, reused ---------- */
const sparkPos = new Float32Array(SPARKS * 3 * 4).fill(-100), sparkVel = new Float32Array(sparkPos.length);
const sparkGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
const sparkMat = new THREE.PointsMaterial({ color: "#FFE082", size: 0.08, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
const sparks = new THREE.Points(sparkGeo, sparkMat);
sparks.frustumCulled = false;
scene.add(sparks);
let sparkSlot = 0, sparkUntil = -1;
function burst(p, now) {
  for (let n = 0; n < SPARKS; n++) {
    const i = (sparkSlot++ % (sparkPos.length / 3)) * 3, a = (n / SPARKS) * Math.PI * 2 + Math.random() * 0.5;
    sparkPos.set([p.x, p.y, p.z], i);
    sparkVel.set([Math.cos(a) * 1.6, 1.4 + Math.random() * 1.2, Math.sin(a) * 1.6], i);
  }
  sparkUntil = now + SPARK_MS;
}
function moveSparks(dt, now) {
  if (sparkUntil < 0) return;
  if (now > sparkUntil) { sparkPos.fill(-100); sparkUntil = -1; }
  else for (let i = 0; i < sparkPos.length; i += 3) {
    sparkVel[i + 1] -= 6 * dt;
    sparkPos[i] += sparkVel[i] * dt; sparkPos[i + 1] += sparkVel[i + 1] * dt; sparkPos[i + 2] += sparkVel[i + 2] * dt;
  }
  sparkGeo.attributes.position.needsUpdate = true;
}

/* ---------- arrival, after the camera lands ---------- */
const easeOut = (u) => 1 - (1 - u) ** 3;
const easeOutBack = (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;   // 0 → 1 with a small overshoot
let shownAt = -1, last = -1;   // ms the coins started to appear (-1: waiting for the camera); the last frame's clock
function arrive(s, now) {
  shownAt = now;
  const here = ((s % L) + L) % L;
  coins.map((c) => ({ c, d: (((c.s - here) % L) + L) % L })).sort((a, b) => a.d - b.d)
    .forEach(({ c, d }, n) => { c.delay = d <= WAVE_M ? n * STAGGER_MS : 0; c.group.visible = true; });
}
/* how far a coin has appeared: 0 → 1; reduced motion: full size, fading in instead */
const appear = (c, now) => (reduce ? 1 : easeOutBack(Math.min(1, Math.max(0, (now - shownAt - c.delay) / APPEAR_MS))));
let fading = reduce;
function fadeIn(now) {
  if (!fading) return;
  const u = Math.min(1, (now - shownAt) / FADE_MS);
  [...MATS, glowMat].forEach((m, i) => { m.opacity = i === 2 ? 0.22 * u : u; if (i < 2 && m.transparent !== u < 1) { m.transparent = u < 1; m.needsUpdate = true; } });
  if (u === 1) fading = false;
}

/* ---------- every frame, from the island loop: t = the loop's clock (s), prevS → s = how far she moved ---------- */
let maxLap = 0, lapCount = 0;
export function updateCoins(t, prevS, s) {
  const now = t * 1000, dt = last < 0 ? 0 : Math.min(0.05, (now - last) / 1000); last = now;
  if (shownAt < 0) { if (introActive()) return; arrive(s, now); }   // nothing until the camera has landed

  /* passed going forward this frame; a long scroll jump can cross a lap line, so walk it lap by lap */
  if (s > prevS) {
    for (let k = Math.floor(prevS / L); k <= Math.floor(s / L); k++) {
      if (k > maxLap) { maxLap = k; lapCount = 0; coins.forEach((c) => (c.taken = false)); lapStarted(); }
      for (const c of coins) {
        const abs = k * L + c.s;
        if (!c.taken && prevS < abs && abs <= s) {
          c.taken = true; c.popAt = now; lapCount++;
          c.mesh.material = fadeMats(c).slice(0, 2); c.glow.material = c.mats[2];
          if (!reduce) burst(c.group.position, now);
          coinCollected(lapCount, coins.length);
        }
      }
    }
  }

  fadeIn(now);
  for (const c of coins) {
    const g = c.group;
    if (c.popAt >= 0) {   // collecting
      const u = Math.min(1, (now - c.popAt) / POP_MS), e = easeOut(u);
      if (!reduce) { g.position.y = Y + POP_UP * e; g.scale.setScalar(1 + POP_SCALE * e); g.rotation.y = c.yaw + POP_SPIN * 2 * Math.PI * e; }
      c.mats[0].opacity = c.mats[1].opacity = 1 - u; c.mats[2].opacity = glowMat.opacity * (1 - u);
      if (u === 1) { c.popAt = -1; g.scale.setScalar(1); c.mesh.material = MATS; c.glow.material = glowMat; }
      continue;
    }
    g.visible = !c.taken;
    if (c.taken) continue;
    const tc = t + c.phase;
    g.scale.setScalar(appear(c, now));
    g.position.y = Y + (reduce ? 0 : Math.sin((tc / BOB_S) * 2 * Math.PI) * BOB);
    g.rotation.y = c.yaw + (reduce ? 0 : (tc / TURN_S) * 2 * Math.PI);
  }
  moveSparks(dt, now);
}
