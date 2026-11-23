import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { grassTex } from "../textures.js";
import { arcStrip, at, stepAt, alongX, L, RC, PATH_IN, HEDGE } from "../course.js";
import { stations } from "../race/stations.js";
import { rand, std, dummy, TAU } from "../../utils.js";
import { placeBushes, jitter } from "./bushes.js";

/* THE PARK — a flat, plain lawn inside the loop (striped grass like the outer lawn), bordered by the hedge
   along the inner edge of the path. */

/* the old trees, bush clusters and flower beds drew numbers from the shared seeded random (utils.js rand) and the bush
   jitter; the same counts are burnt below so the hedge, boats and gulls come out exactly as before */
const burn = (n) => { for (let i = 0; i < n; i++) rand(); };
const OLD = { trees: 82, clusters: 234, rest: 1270, clusterBushes: 40 };   // rest = 2 × 40 cluster rotations + flower beds

/* ---------- the lawn: level with the ground, out to the edging stone ---------- */
arcStrip(-RC, PATH_IN - 0.15, 0.03, 0, L, std("#FFFFFF", { map: grassTex(4), roughness: 1 }), 2);

burn(OLD.trees);

/* ---------- the hedge along the inner edge of the path ---------- */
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
  burn(OLD.clusters);
  const m = new THREE.InstancedMesh(geo, std("#FFFFFF", { roughness: 0.95 }), clumps.length);
  const spots = [];                                             // [x, groundY, z, rotY, height] for the bush model
  clumps.forEach(([x, z, sy, sw, col], i) => {
    const rot = rand() * TAU;
    dummy.position.set(x, sy * 0.8, z); dummy.rotation.set(0, rot, 0); dummy.scale.set(sw, sy, sw * (0.85 + rand() * 0.3)); dummy.updateMatrix();
    m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, col);
  });
  burn(OLD.rest);
  /* the model hedge: one continuous row, bushes 0.45 m apart (each ~1.2 m long, so they overlap),
     long side along the path ±10°, scale ±10%, kept clear of each gate and its checkered strip */
  for (let s = 0; s < L; s += stepAt(s, HEDGE, 0.45)) {
    if (stations.some((st) => Math.abs(st.s - s) < 1.1)) continue;
    const q = at(s), d = HEDGE + (jitter() - 0.5) * 0.08;
    spots.push([q.x + q.ox * d, 0.03, q.z + q.oz * d, alongX(q) + (jitter() - 0.5) * 0.35, 0.7, 0.1]);
  }
  for (let i = 0; i < OLD.clusterBushes; i++) jitter();         // the old cluster bushes' scale draws came before the hedge's
  m.castShadow = true; m.receiveShadow = true;
  placeBushes(spots, m);                                        // the procedural clumps above are the fallback
}
