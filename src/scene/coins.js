import * as THREE from "three";
import { scene } from "./renderer.js";
import { L, LANE, at, lap, faceFwd } from "./course.js";
import { stations } from "./race/stations.js";
import { COINS } from "../content/coins.js";
import { reduce } from "../motion.js";
import { showCoinChip } from "../ui/coinChip.js";

/* COINS: gold coins floating in the runner's lane on the run-up to a station (data: src/content/coins.js). Each sits at
   a track distance (the same s the runner follows), BEFORE m short of the station's flag for the last one and GAP m
   apart before it. Idle: a turn every 1.6 s and a small bob, driven by the island loop (updateCoins), no timelines.
   Collect: as her s passes a coin it pops up, grows, spins fast and fades over POP_MS, then hides until her next lap;
   the coin's chip (src/ui/coinChip.js) shows beside it. Reduced motion: still coins, and collecting is just a fade. */
const R = 0.35, THICK = 0.06, Y = 0.6, BOB = 0.04, TURN_S = 1.6, BOB_S = 2;
const BEFORE = 7, GAP = 3.5;                     // metres: last coin → flag, coin → coin
const POP_MS = 350, POP_UP = 0.5, POP_SCALE = 0.3, POP_SPIN = 3;   // the collect: +0.5 m, ×1.3, 3 extra turns

/* one geometry and one set of materials for every coin: the cylinder's side is the rim, its caps the faces */
const geo = new THREE.CylinderGeometry(R, R, THICK, 40);
const face = new THREE.MeshStandardMaterial({ color: "#F2B035", emissive: "#FFE082", emissiveIntensity: 0.22, metalness: 0.55, roughness: 0.32 });
const rim = new THREE.MeshStandardMaterial({ color: "#B9770E", emissive: "#B9770E", emissiveIntensity: 0.15, metalness: 0.6, roughness: 0.4 });
const MATS = [rim, face, face];

const coins = COINS.flatMap(({ station, coins: list }) => {
  const st = stations.find((x) => x.key === station);
  if (!st) return [];
  return list.map((c, i) => {
    const s = lap(st.s - BEFORE - (list.length - 1 - i) * GAP), q = at(s);
    const group = new THREE.Group(), mesh = new THREE.Mesh(geo, MATS);
    mesh.rotation.x = Math.PI / 2;   // stood on its edge, its faces towards the runner
    mesh.castShadow = true;
    group.add(mesh);
    group.position.set(q.x + q.ox * LANE, Y, q.z + q.oz * LANE);
    scene.add(group);
    return { ...c, s, group, mesh, yaw: faceFwd(q), phase: i * 0.9, takenLap: -1, popAt: -1 };
  });
});

const easeOut = (u) => 1 - (1 - u) ** 3;
/* collecting: the coin gets its own see-through copies of the materials while it fades, then the shared ones back */
function pop(c, now, lapNo) {
  c.takenLap = lapNo; c.popAt = now;
  c.mesh.material = MATS.map((m) => Object.assign(m.clone(), { transparent: true }));
  showCoinChip(c, c.group.position);
}
function settle(c) {
  c.popAt = -1; c.group.visible = false;
  c.mesh.material.forEach((m) => m.dispose());
  c.mesh.material = MATS;
  c.group.scale.setScalar(1);
}

/* every frame, from the island loop: t = the loop's clock (s), prevS → s = how far she moved this frame */
export function updateCoins(t, prevS, s) {
  const now = t * 1000, lapNo = Math.floor(s / L);
  for (const c of coins) {
    /* passed going forward this frame (a long scroll jump can pass several laps' worth: check each) */
    if (s > prevS && c.popAt < 0) {
      for (let k = Math.floor(prevS / L); k <= lapNo; k++) {
        const abs = k * L + c.s;
        if (prevS < abs && abs <= s && c.takenLap !== k) { pop(c, now, k); break; }
      }
    }
    if (c.popAt >= 0) {
      const u = Math.min(1, (now - c.popAt) / POP_MS), e = easeOut(u);
      if (!reduce) {
        c.group.position.y = Y + POP_UP * e;
        c.group.scale.setScalar(1 + POP_SCALE * e);
        c.group.rotation.y += POP_SPIN * 2 * Math.PI * (e - (c.lastE || 0)); c.lastE = e;
      }
      c.mesh.material.forEach((m) => (m.opacity = 1 - u));
      if (u === 1) { c.lastE = 0; settle(c); }
      continue;
    }
    /* taken this lap: stays hidden; a new lap (or running back into the last one) brings it back */
    c.group.visible = c.takenLap !== lapNo;
    if (!c.group.visible) continue;
    c.group.rotation.y = c.yaw + (reduce ? 0 : ((t + c.phase) / TURN_S) * 2 * Math.PI);
    c.group.position.y = Y + (reduce ? 0 : Math.sin(((t + c.phase) / BOB_S) * 2 * Math.PI) * BOB);
  }
}
