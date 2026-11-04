import * as THREE from "three";
import { scene } from "../renderer.js";
import { tex, grassTex } from "../textures.js";
import { arcStrip, arcWall, at, stepAt, L, WALL, PARAPET_TOP, PATH_OUT } from "../course.js";
import { rand, std, TAU } from "../../utils.js";

/* weathered grey-beige concrete with rain streaks */
const concrete = tex(128, 64, (x, w, h) => {
  x.fillStyle = "#B7AD9A"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(70,60,50,${0.04 + Math.random() * 0.08})`; x.fillRect(Math.random() * w, 0, 1 + Math.random() * 3, h * (0.3 + Math.random() * 0.7)); }
  for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(255,250,240,${Math.random() * 0.12})`; x.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
});
concrete.repeat.set(1 / 4, 1);

/* low seawall along the outer edge of the path, flat parapet on top (the lip overhangs the sea) */
const LIP = WALL + 0.25;
arcWall(PATH_OUT, -0.08, PARAPET_TOP, 0, L, std("#C3B9A6", { roughness: 1 }));
arcStrip(PATH_OUT, LIP, PARAPET_TOP, 0, L, std("#D3CAB8", { roughness: 1 }), 0.5);
arcWall(LIP, PARAPET_TOP - 0.18, PARAPET_TOP, 0, L, std("#C8BEAB", { roughness: 1 }), 0.5);
arcWall(WALL, -2.4, PARAPET_TOP - 0.18, 0, L, std("#FFFFFF", { map: concrete, roughness: 1 }), 0.5);

/* outside the wall: a lawn ring sloping gently down to the sea, a sandy pebble edge, soft foam */
const LAWN_OUT = WALL + 7, LAWN_TOP = 0.25, LAWN_LOW = -0.85, SEA_Y = -1.1;
/* the lawn's inner edge tucks 0.3 m under the wall (its face runs down to -2.4 m), so no water shows at the base */
arcStrip(WALL - 0.3, LAWN_OUT, LAWN_TOP, 0, L, std("#FFFFFF", { map: grassTex(2), roughness: 1 }), 1, LAWN_LOW);
const sand = tex(64, 64, (x, w, h) => {
  x.fillStyle = "#D8C7A3"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const v = 150 + Math.random() * 90; x.fillStyle = `rgba(${v},${v * 0.92},${v * 0.8},${0.4 + Math.random() * 0.5})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.6, 0, TAU); x.fill(); }
});
sand.repeat.set(1, 1);
arcStrip(LAWN_OUT, LAWN_OUT + 1.6, LAWN_LOW, 0, L, std("#FFFFFF", { map: sand, roughness: 1 }), 1, SEA_Y - 0.35);
const foamTex = tex(128, 32, (x, w, h) => {
  x.clearRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { const y = Math.random() * h, a = Math.pow(1 - Math.abs(y / h - 0.5) * 2, 1.5); x.fillStyle = `rgba(255,255,255,${a * (0.25 + Math.random() * 0.55)})`; x.beginPath(); x.ellipse(Math.random() * w, y, 1 + Math.random() * 4, 0.6 + Math.random() * 1.4, 0, 0, TAU); x.fill(); }
});
foamTex.repeat.set(1 / 3, 1);
const foam = arcStrip(LAWN_OUT + 0.5, LAWN_OUT + 1.7, SEA_Y + 0.03, 0, L, new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, depthWrite: false, opacity: 0.85 }), 1);
foam.receiveShadow = false;
/* the lawn is plain grass; burn the 309 random numbers its old bushes used (57 vertex lumps + 36 × 7)
   so the seeded park layout that follows stays exactly where it was */
for (let i = 0; i < 309; i++) rand();
/* the foam drifts gently along the shore */
export function updateShore(t) { foamTex.offset.set(t * 0.03, Math.sin(t * 0.7) * 0.06); }
