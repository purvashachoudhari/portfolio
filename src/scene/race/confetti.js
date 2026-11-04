import * as THREE from "three";
import { scene } from "../renderer.js";
import { finishGate } from "./stations.js";
import { rand, pick, dummy, TAU } from "../../utils.js";

const CONF = 260, confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), CONF);
const confData = [];
for (let i = 0; i < CONF; i++) { confetti.setColorAt(i, new THREE.Color(pick(["#FF6B57", "#F5B83D", "#3FB59A", "#7C8CF8", "#FFFFFF", "#E86A9A"]))); confData.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), live: 0 }); }
confetti.visible = false; scene.add(confetti);
export function burst() {
  const a = finishGate.board.position; confetti.visible = true;
  confData.forEach((c) => { c.p.set(a.x + (rand() - 0.5) * 8, 5 + rand() * 2, a.z + (rand() - 0.5) * 8); c.v.set((rand() - 0.5) * 3, rand() * 3, (rand() - 0.5) * 3); c.r.set(rand() * TAU, rand() * TAU, 0); c.live = 4 + rand() * 2; });
}
export function updateConfetti(dt) {
  if (!confetti.visible) return; let any = false;
  confData.forEach((c, i) => {
    if (c.live > 0) { any = true; c.live -= dt; c.v.y -= 2.2 * dt; c.v.multiplyScalar(0.985); c.p.addScaledVector(c.v, dt); c.r.x += dt * 4; c.r.y += dt * 3; }
    dummy.position.copy(c.p); dummy.rotation.copy(c.r); dummy.scale.setScalar(c.live > 0 && c.p.y > 0 ? 1 : 0); dummy.updateMatrix(); confetti.setMatrixAt(i, dummy.matrix);
  });
  confetti.instanceMatrix.needsUpdate = true; if (!any) confetti.visible = false;
}
