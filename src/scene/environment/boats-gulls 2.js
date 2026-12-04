import * as THREE from "three";
import { scene } from "../renderer.js";
import { rand, pick, std, PI, TAU } from "../../lib/utils.js";

/* ---------- sailboats + gulls ---------- */
const boats = [];
for (let i = 0; i < 7; i++) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, TAU, PI / 2, PI / 2), std("#FFFFFF")); hull.scale.set(1.1, 0.7, 3); g.add(hull);
  const deck = new THREE.Mesh(new THREE.CircleGeometry(1, 16), std(pick(["#C68B59", "#2F4E6E"]))); deck.rotation.x = -PI / 2; deck.scale.set(1.1, 3, 1); deck.position.y = 0.01; g.add(deck);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 7, 6), std("#E8E2D8")); mast.position.y = 3.5; g.add(mast);
  const sail = new THREE.BufferGeometry(); sail.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.8, 0.1, 0, 6.8, 0.1, 0, 0.8, -2.6], 3)); sail.computeVertexNormals();
  g.add(new THREE.Mesh(sail, std(pick(["#FFFFFF", "#FFE7D6", "#FF6B57"]), { side: THREE.DoubleSide })));
  const a = rand() * TAU, r = 110 + rand() * 120;                    // out at sea, beyond the loop
  g.position.set(Math.cos(a) * r, -1.0, Math.sin(a) * r); g.rotation.y = rand() * TAU; g.traverse((o) => (o.castShadow = true));
  scene.add(g); boats.push({ g, ph: rand() * TAU, a, r, sp: 0.004 + rand() * 0.006 });
}
const gulls = [];
for (let i = 0; i < 9; i++) {
  const g = new THREE.Group(), wm = std("#FFFFFF", { side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.4, 4, 8), std("#F2F2F2")); body.rotation.x = PI / 2; g.add(body);
  const wings = [-1, 1].map((sd) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), wm); w.geometry.translate(0.45, 0, 0); w.rotation.x = -PI / 2; const p = new THREE.Group(); p.scale.x = sd; p.add(w); g.add(p); return p; });
  scene.add(g); gulls.push({ g, wings, r: 30 + rand() * 50, h: 16 + rand() * 12, ph: rand() * TAU, sp: 0.05 + rand() * 0.05 });
}

export function updateBoatsGulls(t, dt) {
  boats.forEach((b) => { b.g.position.y = -1.0 + Math.sin(t * 1.2 + b.ph) * 0.12; b.g.rotation.z = Math.sin(t * 0.9 + b.ph) * 0.05; b.a += b.sp * dt; b.g.position.x = Math.cos(b.a) * b.r; b.g.position.z = Math.sin(b.a) * b.r; b.g.rotation.y = -b.a; });
  gulls.forEach((g) => { const a = g.ph + t * g.sp; g.g.position.set(Math.cos(a) * g.r, g.h + Math.sin(t + g.ph) * 1.5, Math.sin(a) * g.r - 30); g.g.rotation.y = -a; const f = Math.sin(t * 7 + g.ph) * 0.5; g.wings[0].rotation.z = f; g.wings[1].rotation.z = f; });
}
