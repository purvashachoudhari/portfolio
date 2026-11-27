import * as THREE from "three";
import { scene } from "./renderer.js";

/* THE COURSE — a closed stadium loop: two straights joined by two semicircles.
   s = metres run along the centreline (keeps counting up across laps).
   Offsets d are measured from the centreline: + is outward (toward the sea), − is into the park. */
export const STRAIGHT = 40, RC = 18;                // straight length, curve radius of the centreline
export const L = 2 * STRAIGHT + 2 * Math.PI * RC;   // one lap ≈ 193 m (shown as 10 km)
export const PATH_IN = -2.8, PATH_OUT = 2.8, PATH_MID = 0;     // the 5.6 m path (was 4.5 m); the hedge, edging, lane lines and outer lawn all follow it
export const WALL = PATH_OUT + 0.8, PARAPET_TOP = 0.8;   // where the old seawall stood (now outer lawn); WALL still sets the lawn's outer edge and the banner poles
export const HEDGE = PATH_IN - 0.75;                // hedge along the inner edge of the path
export const LANE = 0;                              // the runner's line
const C = Math.PI * RC, S2 = STRAIGHT / 2;

/* anticlockwise parameter u: position, direction and outward normal */
function base(u) {
  u = ((u % L) + L) % L;
  if (u < STRAIGHT) return { x: -S2 + u, z: RC, dx: 1, dz: 0, ox: 0, oz: 1, curve: false };
  u -= STRAIGHT;
  if (u < C) { const t = u / RC, sn = Math.sin(t), cs = Math.cos(t); return { x: S2 + RC * sn, z: RC * cs, dx: cs, dz: -sn, ox: sn, oz: cs, curve: true }; }
  u -= C;
  if (u < STRAIGHT) return { x: S2 - u, z: -RC, dx: -1, dz: 0, ox: 0, oz: -1, curve: false };
  u -= STRAIGHT;
  const t = u / RC, sn = Math.sin(t), cs = Math.cos(t); return { x: -S2 - RC * sn, z: -RC * cs, dx: -cs, dz: sn, ox: -sn, oz: -cs, curve: true };
}
/* she runs clockwise: the sea is on her left, the park on her right */
export function at(s) { const b = base(-s); return { x: b.x, z: b.z, ox: b.ox, oz: b.oz, fx: -b.dx, fz: -b.dz, curve: b.curve }; }
export const lap = (s) => ((s % L) + L) % L;
/* the s-step that gives a real spacing of `step` metres at offset d (curves stretch outward) */
export const stepAt = (s, d, step) => (at(s).curve ? (step * RC) / (RC + d) : step);
export const yawOut = (q) => Math.atan2(-q.oz, q.ox);   // local +x → outward
export const faceOut = (q) => Math.atan2(q.ox, q.oz);   // local +z → toward the sea
export const faceFwd = (q) => Math.atan2(q.fx, q.fz);   // local +z → running direction
export const faceBack = (q) => Math.atan2(-q.fx, -q.fz);
export const alongX = (q) => Math.atan2(-q.fz, q.fx);   // local +x → running direction

function build(pts, uv, n, wall) {
  const idx = [];
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  /* keep floor strips facing up whichever way the loop winds */
  if (!wall && g.attributes.normal.getY(1) < 0) { g.setIndex(idx.map((v, i) => idx[i - (i % 3) + 2 - (i % 3)])); g.computeVertexNormals(); }
  return g;
}
/* strip between offsets d1 and d2, around the loop from s0 to s1 (y2: height at d2, for slopes) */
export function arcStrip(d1, d2, y, s0, s1, mat, step = 1, y2 = y) {
  const n = Math.ceil((s1 - s0) / step), pos = [], uv = [];
  for (let i = 0; i <= n; i++) { const s = s0 + ((s1 - s0) * i) / n, q = at(s); pos.push(q.x + q.ox * d1, y, q.z + q.oz * d1, q.x + q.ox * d2, y2, q.z + q.oz * d2); uv.push(s, 0, s, 1); }
  const m = new THREE.Mesh(build(pos, uv, n, false), mat); m.receiveShadow = true; scene.add(m); return m;
}
/* vertical strip at offset d */
export function arcWall(d, y0, y1, s0, s1, mat, step = 1) {
  const n = Math.ceil((s1 - s0) / step), pos = [], uv = [];
  for (let i = 0; i <= n; i++) { const s = s0 + ((s1 - s0) * i) / n, q = at(s); pos.push(q.x + q.ox * d, y0, q.z + q.oz * d, q.x + q.ox * d, y1, q.z + q.oz * d); uv.push(s, 0, s, 1); }
  mat.side = THREE.DoubleSide;
  const m = new THREE.Mesh(build(pos, uv, n, true), mat); m.receiveShadow = true; scene.add(m); return m;
}
