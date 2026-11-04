import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { scene } from "../renderer.js";
import { grassTex } from "../textures.js";
import { arcStrip, at, stepAt, alongX, L, RC, PATH_IN, HEDGE } from "../course.js";
import { stations } from "../race/stations.js";
import { rand, pick, std, dummy, PI, TAU } from "../../utils.js";
import { placeBushes, jitter } from "./bushes.js";

/* THE PARK — lush green infield inside the loop */

/* mown grass with soft stripes */
const grass = grassTex(4);
arcStrip(-RC, PATH_IN - 0.15, 0.03, 0, L, std("#FFFFFF", { map: grass, roughness: 1 }), 2);

/* ---------- palms + rounded-canopy trees ---------- */
function palmGeo(bend) {
  const parts = [], trunkCol = new THREE.Color("#8B6A4A"), ringCol = new THREE.Color("#6F5238");
  const H = 7.5, segs = 10;
  const pt = (t) => new THREE.Vector3(Math.sin(t * PI * 0.5) * bend, t * H, 0);
  for (let i = 0; i < segs; i++) {
    const a = pt(i / segs), b = pt((i + 1) / segs), len = a.distanceTo(b);
    const g = new THREE.CylinderGeometry(0.2 - i * 0.008, 0.26 - i * 0.008, len * 1.02, 9); g.translate(0, len / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z);
    paint(g, i % 2 ? trunkCol : ringCol); parts.push(g);
  }
  const top = pt(1), leafCols = [new THREE.Color("#3E8E4E"), new THREE.Color("#4FA45B"), new THREE.Color("#367F45")];
  for (let k = 0; k < 11; k++) {
    const g = new THREE.PlaneGeometry(1, 4.4, 2, 12), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = (p.getY(i) + 2.2) / 4.4;                       // 0 base → 1 tip
      p.setX(i, p.getX(i) * Math.sin(Math.max(0.05, t) * PI) * 1.1);
      p.setZ(i, -Math.pow(t, 2) * 2.2 + Math.abs(p.getX(i)) * 0.25);
      p.setY(i, t * 4.2);
    }
    g.computeVertexNormals();
    g.rotateX(-PI / 2 + 0.35); g.rotateY((k / 11) * TAU + (k % 2) * 0.2);
    g.translate(top.x, top.y - 0.1, top.z); paint(g, leafCols[k % 3]); parts.push(g);
  }
  const coco = new THREE.SphereGeometry(0.22, 8, 6); coco.translate(top.x + 0.25, top.y - 0.35, 0.1); paint(coco, new THREE.Color("#5C4A2E")); parts.push(coco);
  return mergeGeometries(parts.map((g) => g.toNonIndexed()));
}
function paint(g, c) { const n = g.attributes.position.count, cols = new Float32Array(n * 3); for (let i = 0; i < n; i++) { cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; } g.setAttribute("color", new THREE.BufferAttribute(cols, 3)); }
function roundTree(h) {
  const parts = [], trunk = new THREE.CylinderGeometry(0.18, 0.28, h, 8); trunk.translate(0, h / 2, 0); paint(trunk, new THREE.Color("#7A5A3E")); parts.push(trunk);
  const leaf = [new THREE.Color("#3F7F3A"), new THREE.Color("#4F9445"), new THREE.Color("#386F33")];
  [[0, h + 1.2, 0, 1.9], [0.9, h + 0.6, 0.4, 1.4], [-0.8, h + 0.7, -0.3, 1.5], [0.1, h + 2.2, -0.2, 1.3]].forEach(([x, y, z, r], k) => {
    const g = new THREE.IcosahedronGeometry(r, 1); g.translate(x, y, z); paint(g, leaf[k % 3]); parts.push(g);
  });
  return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
}

/* a random point in the park at least `margin` metres in from the path */
const spot = (margin) => { const s = rand() * L, d = -RC + 1 + rand() * (RC - 1 + PATH_IN - margin), q = at(s); return [q.x + q.ox * d, q.z + q.oz * d]; };
/* every tree stands on its own: trunks ≥ 4 m apart, bush clusters and flower beds kept clear of them */
const trunks = [];
const clearOf = (x, z, gap) => trunks.every(([tx, tz]) => (tx - x) ** 2 + (tz - z) ** 2 >= gap * gap);
const spotClear = (margin, gap) => { let p; for (let n = 0; n < 200; n++) { p = spot(margin); if (clearOf(p[0], p[1], gap)) break; } return p; };
{
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  /* scattered, so the far side of the loop stays visible */
  const kinds = [[palmGeo(0.9), 3], [palmGeo(1.8), 2], [palmGeo(0.3), 3], [roundTree(2.4), 4], [roundTree(3.2), 3]];
  kinds.forEach(([geo, n]) => {
    const m = new THREE.InstancedMesh(geo, mat, n);
    for (let i = 0; i < n; i++) { const [x, z] = spotClear(3.5, 4); trunks.push([x, z]); dummy.position.set(x, 0, z); dummy.rotation.set(0, rand() * TAU, 0); dummy.scale.setScalar(0.6 + rand() * 0.25); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }
    m.castShadow = true; m.receiveShadow = true; scene.add(m);
  });
}

/* ---------- dense, rounded, low bushes + the hedge along the inner edge of the path ---------- */
{
  const geo = mergeVertices(new THREE.IcosahedronGeometry(1, 1)), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 0.86 + rand() * 0.28; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }   // lumpy clumps
  geo.computeVertexNormals();
  const greens = ["#3E6C2B", "#4B7E33", "#355E26", "#5A8B3B", "#44752F"].map((c) => new THREE.Color(c));
  const clumps = [];                                            // [x, z, height, width, colour]
  for (let s = 0; s < L; s += stepAt(s, HEDGE, 0.55)) {
    if (stations.some((st) => Math.abs(st.s - s) < 0.8)) continue;   // leave room for the gate posts
    const q = at(s), d = HEDGE + (rand() - 0.5) * 0.15;
    clumps.push([q.x + q.ox * d, q.z + q.oz * d, 0.32 + rand() * 0.06, 0.5 + rand() * 0.1, greens[(clumps.length >> 2) % 2]]);
  }
  const hedgeCount = clumps.length;
  for (let c = 0; c < 10; c++) {
    const [cx, cz] = spotClear(3, 3.2);
    for (let k = 3 + Math.floor(rand() * 4); k > 0; k--) clumps.push([cx + (rand() - 0.5) * 2.2, cz + (rand() - 0.5) * 2.2, 0.25 + rand() * 0.3, 0.5 + rand() * 0.35, pick(greens)]);
  }
  const m = new THREE.InstancedMesh(geo, std("#FFFFFF", { roughness: 0.95 }), clumps.length);
  const spots = [];                                             // [x, groundY, z, rotY, height] for the bush model
  clumps.forEach(([x, z, sy, sw, col], i) => {
    const rot = rand() * TAU;
    dummy.position.set(x, sy * 0.8, z); dummy.rotation.set(0, rot, 0); dummy.scale.set(sw, sy, sw * (0.85 + rand() * 0.3)); dummy.updateMatrix();
    m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, col);
    if (i >= hedgeCount) spots.push([x, 0.03, z, rot, 0.8]);
  });
  /* the model hedge: one continuous row, bushes 0.45 m apart (each ~1.2 m long, so they overlap),
     long side along the path ±10°, scale ±10%, kept clear of each gate and its checkered strip */
  for (let s = 0; s < L; s += stepAt(s, HEDGE, 0.45)) {
    if (stations.some((st) => Math.abs(st.s - s) < 1.1)) continue;
    const q = at(s), d = HEDGE + (jitter() - 0.5) * 0.08;
    spots.push([q.x + q.ox * d, 0.03, q.z + q.oz * d, alongX(q) + (jitter() - 0.5) * 0.35, 0.7, 0.1]);
  }
  m.castShadow = true; m.receiveShadow = true;
  placeBushes(spots, m);                                        // the procedural clumps above are the fallback
}

/* ---------- flower beds ---------- */
{
  const beds = [], flowers = [], cols = ["#F06A8A", "#F7C948", "#E8483F", "#FFFFFF", "#B57BE0"].map((c) => new THREE.Color(c));
  for (let b = 0; b < 4; b++) {
    const [x, z] = spotClear(3, 3.8), rx = 1.2 + rand() * 0.8, rz = 0.8 + rand() * 0.5, rot = rand() * PI, col = pick(cols);
    beds.push([x, z, rx, rz, rot]);
    for (let k = 0; k < 40; k++) {
      const a = rand() * TAU, r = Math.sqrt(rand()) * 0.92, lx = Math.cos(a) * r * rx, lz = Math.sin(a) * r * rz;
      flowers.push([x + lx * Math.cos(rot) - lz * Math.sin(rot), z + lx * Math.sin(rot) + lz * Math.cos(rot), rand() < 0.75 ? col : pick(cols)]);
    }
  }
  const soil = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.16, 24), std("#5A3E2B", { roughness: 1 }), beds.length);
  beds.forEach(([x, z, rx, rz, rot], i) => { dummy.position.set(x, 0.08, z); dummy.rotation.set(0, -rot, 0); dummy.scale.set(rx, 1, rz); dummy.updateMatrix(); soil.setMatrixAt(i, dummy.matrix); });
  soil.receiveShadow = true; scene.add(soil);
  const fm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 0), std("#FFFFFF", { roughness: 0.7 }), flowers.length);
  flowers.forEach(([x, z, c], i) => { dummy.position.set(x, 0.24 + rand() * 0.12, z); dummy.rotation.set(rand(), rand(), 0); dummy.scale.setScalar(0.8 + rand() * 0.5); dummy.updateMatrix(); fm.setMatrixAt(i, dummy.matrix); fm.setColorAt(i, c); });
  scene.add(fm);
}
