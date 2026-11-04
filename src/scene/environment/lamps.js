import * as THREE from "three";
import { scene } from "../renderer.js";
import { tex } from "../textures.js";
import { at, stepAt, L, WALL, PATH_OUT, PARAPET_TOP } from "../course.js";
import { stations } from "../race/stations.js";
import { std, dummy } from "../../utils.js";

/* small bollard lights set into the parapet: at night they make a glowing ring round the loop */
export const lampPos = [];
const D = (PATH_OUT + WALL) / 2;                     // centre of the parapet top
const housingGeo = new THREE.CylinderGeometry(0.09, 0.1, 0.16, 10); housingGeo.translate(0, 0.08, 0);
const lensGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10); lensGeo.translate(0, 0.165, 0);
const spots = [];
for (let s = 2; s < L - 1; s += stepAt(s, D, 4)) if (stations.every((st) => Math.abs(st.s - s) > 1)) spots.push(s);
const housings = new THREE.InstancedMesh(housingGeo, std("#7A766E", { roughness: 0.6, metalness: 0.3 }), spots.length);
const bulbMat = new THREE.MeshBasicMaterial({ color: "#FFF1D6" });
const lenses = new THREE.InstancedMesh(lensGeo, bulbMat, spots.length);
const glowPts = [];
spots.forEach((s, i) => {
  const q = at(s); dummy.position.set(q.x + q.ox * D, PARAPET_TOP, q.z + q.oz * D); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
  housings.setMatrixAt(i, dummy.matrix); lenses.setMatrixAt(i, dummy.matrix);
  const p = new THREE.Vector3(q.x + q.ox * D, PARAPET_TOP + 0.2, q.z + q.oz * D); lampPos.push(p); glowPts.push(p.x, p.y, p.z);
});
scene.add(housings, lenses);

/* soft golden glow on every lamp */
const glowTex = tex(64, 64, (x, w) => {
  const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, "rgba(255,240,200,1)"); g.addColorStop(0.25, "rgba(255,200,110,.55)"); g.addColorStop(1, "rgba(255,170,60,0)");
  x.fillStyle = g; x.fillRect(0, 0, w, w);
}, false);
const glowGeo = new THREE.BufferGeometry(); glowGeo.setAttribute("position", new THREE.Float32BufferAttribute(glowPts, 3));
const glow = new THREE.Points(glowGeo, new THREE.PointsMaterial({ map: glowTex, color: "#FFD27A", size: 13 * Math.min(window.devicePixelRatio, 2), sizeAttenuation: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
glow.visible = false; scene.add(glow);

/* a pool of real lights that follows you on the night run */
const lampLights = [];
for (let i = 0; i < 6; i++) { const l = new THREE.PointLight("#FFC98A", 0, 12, 1.6); scene.add(l); lampLights.push(l); }

export function setLampsNight(isNight) {
  bulbMat.color.set(isNight ? "#FFD98A" : "#FFF1D6");
  bulbMat.color.multiplyScalar(isNight ? 2.4 : 1);
  lampLights.forEach((l) => (l.intensity = isNight ? 8 : 0));
  glow.visible = isNight;
}
/* move the light pool to the lamps nearest the runner */
export function updateLampLights(pos, t) {
  const near = lampPos.map((p, i) => [p.distanceToSquared(pos), i]).sort((a, b) => a[0] - b[0]).slice(0, lampLights.length);
  near.forEach(([, i], j) => lampLights[j].position.copy(lampPos[i]));
}
