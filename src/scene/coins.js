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
   The coin (built once, shared): a chunky cartoon game coin, 0.8 m across and 0.12 m thick: a thick pillow-edged rim,
   a step down to a raised inner ring, a recessed face, and a puffy rounded star on both faces (three material groups:
   yellow face, deeper orange rim, lighter star), glossy (clearcoat, a low room reflection made once: the scene has no
   environment map of its own) with a warm emissive so it stays bright in shade, a faint warm glow behind it, and
   leaned back TILT so its thickness shows. No shadows.
   Arrival: none show (or can be collected) while the intro camera flies in (camera.js introActive, the same state that
   hands scroll to the runner); once it has landed they pop in as a wave along the track ahead of her, nearest first.
   Idle: a turn every TURN_S and a small bob, each coin on its own random phase, set every frame from the island loop
   (which stops with the tab hidden: requestAnimationFrame doesn't run then).
   Collect: as her s passes a coin forward it pops (up, ×1.3, a fast spin), a few gold sparkles burst from it, and it
   fades over POP_MS. Collected coins stay collected (running back doesn't restore them) until a new lap starts.
   The comment pill: src/ui/coinMessage.js (the first coin of each stretch changes its line).
   Reduced motion: still coins that simply fade in, and the collect is only a fade. */
const R = 0.4, HALF = 0.06, TURN_S = 2, BOB = 0.04, BOB_S = 2;
const POP_MS = 350, POP_UP = 0.5, POP_SCALE = 0.3, POP_SPIN = 3;
const APPEAR_MS = 250, STAGGER_MS = 40, WAVE_M = 45, FADE_MS = 300;
const SPARKS = 7, SPARK_MS = 450;

/* ---------- the stretches: by track distance, each from the previous flag to this one ---------- */
/* the first stretch starts at her start line (s = 0) instead, with start.count coins spaced like every other stretch:
   S = the gap between neighbouring coins on the other stretches (averaged; they're all equal), so the line reads
   start → S → coin 1 → S → coin 2 → clearBefore → the first flag. The flags sit evenly round the loop and the start
   line half a stretch before the first, which leaves exactly count × S + clearBefore there (19.3 m), so the start line
   stays at s = 0; were the room ever short, the coins would bunch towards her rather than spill past the flag.
   Every coin knows its station and whether it opens the stretch (that one changes the comment) */
const { perStation, clearAfter, clearBefore, height: Y, start } = COIN_LAYOUT;
const lapPos = (s) => ((s % L) + L) % L;
const gaps = stations.slice(1).map((st, k) => (st.s - stations[k].s - clearAfter - clearBefore) / (perStation + 1));
const S = gaps.reduce((a, b) => a + b, 0) / gaps.length;
const slots = stations.flatMap((st, k) => {
  let at;
  if (k === 0) {
    const room = st.s - clearBefore, gap = Math.min(S, room / start.count);
    at = Array.from({ length: start.count }, (_, i) => gap * (i + 1));
  } else {
    const prev = stations[k - 1].s, from = prev + clearAfter, usable = st.s - prev - clearAfter - clearBefore;
    at = Array.from({ length: perStation }, (_, i) => from + (usable * (i + 1)) / (perStation + 1));
  }
  return at.map((s, i) => ({ s: lapPos(s), station: st.key, opens: i === 0 }));
});

/* ---------- the coin, built once: a chunky cartoon game coin ---------- */
/* Profiles (radius, height) turned round the y axis. LatheGeometry points its normals by the profile's direction, so
   every part runs bottom → top: the faces from the centre out (bottom) and back in (top), the rim round its pillow
   edge. Top half: a recessed face, a raised inner ring, a shallow step, then the thick rounded outer rim */
const turn = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 64).toNonIndexed();
const FACE_Y = 0.02;
const faceTop = [[0.215, FACE_Y], [0, FACE_Y]];
const ringTop = [[0.29, 0.034], [0.278, 0.042], [0.262, 0.046], [0.246, 0.043], [0.232, 0.034], [0.222, 0.024], [0.215, FACE_Y]];
const rimTop = [[R, 0], [0.398, 0.018], [0.392, 0.033], [0.381, 0.046], [0.366, 0.055], [0.348, HALF], [0.33, 0.057], [0.314, 0.048], [0.302, 0.038], [0.29, 0.034]];
const mirror = (pts) => pts.map(([r, y]) => [r, -y]).reverse();   // a top half as its bottom half, still running outward
const bodyGeo = mergeGeometries([turn(mirror([...ringTop, ...faceTop])), turn([...ringTop, ...faceTop])]);
const rimGeo = turn([...mirror(rimTop), ...rimTop]);
/* the star: five rounded tips, puffy (bevelled), sitting on each recessed face */
const star = new THREE.Shape(), OUT = 0.15, IN = 0.068, ROUND = 0.2;   // ROUND: how much of each tip is rounded off
const pt = (i, r) => { const a = (i / 10) * Math.PI * 2 + Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; };
for (let i = 0; i < 10; i++) {
  if (i % 2) { star.lineTo(...pt(i, IN)); continue; }
  const [tx, ty] = pt(i, OUT), [ax, ay] = pt(i - 1, IN), [bx, by] = pt(i + 1, IN);
  const before = [tx + (ax - tx) * ROUND, ty + (ay - ty) * ROUND], after = [tx + (bx - tx) * ROUND, ty + (by - ty) * ROUND];
  i ? star.lineTo(...before) : star.moveTo(...before);
  star.quadraticCurveTo(tx, ty, ...after);
}
const BEVEL = 0.01;
const starTop = new THREE.ExtrudeGeometry(star, { depth: 0.018, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: 0.012, bevelSegments: 3, curveSegments: 6 })
  .rotateX(-Math.PI / 2).translate(0, FACE_Y + BEVEL, 0);
const starBottom = starTop.clone().rotateX(Math.PI);
const geo = mergeGeometries([bodyGeo, rimGeo, mergeGeometries([starTop, starBottom])], true)
  .rotateX(Math.PI / 2);   // stood on its edge, faces forward; groups: 0 the faces and inner ring, 1 the rim, 2 the stars
[bodyGeo, rimGeo, starTop, starBottom].forEach((g) => g.dispose());

/* cartoon gloss: a little metal, a clearcoat for the bright soft highlight, a low room reflection (PMREM, made once,
   used only by the coins), and a warm emissive so they stay bright in shade */
const pmrem = new THREE.PMREMGenerator(renderer);
const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();
const glossy = (color) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.35, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15,
  envMap, envMapIntensity: 0.45, emissive: "#FF9A00", emissiveIntensity: 0.25 });
const MATS = [glossy("#FFC21A"), glossy("#F29A0E"), glossy("#FFD23F")];   // face + ring, the deeper orange rim, the lighter star
const TILT = -15 * Math.PI / 180;   // leaned back a little, so the coin's thickness shows

/* the glow: a soft additive dot behind each coin */
const glowTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,211,107,1)"); r.addColorStop(1, "rgba(255,211,107,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const glowMat = new THREE.SpriteMaterial({ map: glowTex, color: "#FFD36B", transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false });

const coins = slots.map(({ s, station, opens }) => {
  /* group: where it stands, facing along the track and leaned back; spin: the turn, round the leaned axis */
  const q = at(s), group = new THREE.Group(), spin = new THREE.Group(), mesh = new THREE.Mesh(geo, MATS), glow = new THREE.Sprite(glowMat);
  glow.scale.setScalar(R * 3.2); glow.renderOrder = -1;
  spin.add(mesh); group.add(glow, spin);
  group.rotation.set(TILT, faceFwd(q), 0, "YXZ");
  group.position.set(q.x + q.ox * LANE, Y, q.z + q.oz * LANE);
  group.visible = false;
  scene.add(group);
  return { s, station, opens, group, spin, mesh, glow, phase: Math.random() * TURN_S, taken: false, popAt: -1, mats: null };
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
  lapStarted();   // the comment pill shows its idle line from now on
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
  glowMat.opacity = 0.22 * u;
  MATS.forEach((m) => { m.opacity = u; if (m.transparent !== u < 1) { m.transparent = u < 1; m.needsUpdate = true; } });
  if (u === 1) fading = false;
}

/* ---------- every frame, from the island loop: t = the loop's clock (s), prevS → s = how far she moved ---------- */
let maxLap = 0;
export function updateCoins(t, prevS, s) {
  const now = t * 1000, dt = last < 0 ? 0 : Math.min(0.05, (now - last) / 1000); last = now;
  if (shownAt < 0) { if (introActive()) return; arrive(s, now); }   // nothing until the camera has landed

  /* passed going forward this frame; a long scroll jump can cross a lap line, so walk it lap by lap */
  if (s > prevS) {
    for (let k = Math.floor(prevS / L); k <= Math.floor(s / L); k++) {
      if (k > maxLap) { maxLap = k; coins.forEach((c) => (c.taken = false)); lapStarted(); }
      for (const c of coins) {
        const abs = k * L + c.s;
        if (!c.taken && prevS < abs && abs <= s) {
          c.taken = true; c.popAt = now;
          c.mesh.material = fadeMats(c).slice(0, MATS.length); c.glow.material = c.mats[MATS.length];
          if (!reduce) burst(c.group.position, now);
          if (c.opens) coinCollected(c.station);
        }
      }
    }
  }

  fadeIn(now);
  for (const c of coins) {
    const g = c.group;
    if (c.popAt >= 0) {   // collecting
      const u = Math.min(1, (now - c.popAt) / POP_MS), e = easeOut(u);
      if (!reduce) { g.position.y = Y + POP_UP * e; g.scale.setScalar(1 + POP_SCALE * e); c.spin.rotation.y += POP_SPIN * 2 * Math.PI * (e - (c.lastE || 0)); c.lastE = e; }
      c.mats.forEach((m, i) => (m.opacity = (i === MATS.length ? glowMat.opacity : 1) * (1 - u)));
      if (u === 1) { c.popAt = -1; c.lastE = 0; g.scale.setScalar(1); c.mesh.material = MATS; c.glow.material = glowMat; }
      continue;
    }
    g.visible = !c.taken;
    if (c.taken) continue;
    const tc = t + c.phase;
    g.scale.setScalar(appear(c, now));
    g.position.y = Y + (reduce ? 0 : Math.sin((tc / BOB_S) * 2 * Math.PI) * BOB);
    c.spin.rotation.y = reduce ? 0 : (tc / TURN_S) * 2 * Math.PI;
  }
  moveSparks(dt, now);
}
