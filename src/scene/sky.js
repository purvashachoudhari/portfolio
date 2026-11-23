import * as THREE from "three";
import { scene } from "./renderer.js";
import { rand, TAU } from "../utils.js";

export const SUN_DIR = new THREE.Vector3(0.3, 0.16, -1).normalize();
/* day: the sea is a bowl that curves up past the top of the screen, so the sky is never seen. The dome and the fog are
   one flat blue, the colour of the far water, so distant water softens into it while still showing its waves. */
const DAY_SEA = "#5677AB";
export const PAL = {
  day:   { top: DAY_SEA, mid: DAY_SEA, hor: DAY_SEA, sun: "#FFD9A6", sunI: 2.6, hemiSky: "#CFE2F5", hemiGround: "#E9C5A0", hemiI: 1.05, fog: DAY_SEA, sea: "#134A78", spec: "#FFE0B8", exp: 1.05 },
  night: { top: "#060A1C", mid: "#151A3E", hor: "#3A2858", sun: "#9AA8E0", sunI: 0.35, hemiSky: "#3A4A80", hemiGround: "#2A2238", hemiI: 0.35, fog: "#1C1A3A", sea: "#0B2B3C", spec: "#FFD58A", exp: 1.25 }
};
const skyU = {
  top: { value: new THREE.Color(PAL.day.top) }, mid: { value: new THREE.Color(PAL.day.mid) }, hor: { value: new THREE.Color(PAL.day.hor) },
  sunCol: { value: new THREE.Color(PAL.day.sun) }, sunDir: { value: SUN_DIR }, sunAmt: { value: 0 },   // no sun disc/halo in the day sky (the sun light and water glint are separate)
  belowDark: { value: 0 }   // night only: the sky darkens a little below the horizon
};
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  /* by day the sky isn't tone-mapped, so its colours show exactly as set, the same way the fog colour does */
  toneMapped: false,
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 top, mid, hor, sunCol, sunDir; uniform float sunAmt, belowDark; varying vec3 vDir;
    void main(){ vec3 d = normalize(vDir); float h = d.y;
      vec3 c = mix(hor, mid, smoothstep(-0.02, 0.16, h)); c = mix(c, top, smoothstep(0.14, 0.6, h));
      float s = max(dot(d, normalize(sunDir)), 0.0);
      c += sunCol * (pow(s, 900.0) * 3.0 + pow(s, 40.0) * 0.45 + pow(s, 6.0) * 0.18) * sunAmt;
      if (h < 0.0) c = mix(hor, hor * (1.0 - belowDark), clamp(-h * 6.0, 0.0, 1.0));
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
}));
scene.add(sky);
const skyMat = sky.material;
/* stars for the night run */
const starGeo = new THREE.BufferGeometry(), starPos = [];
for (let i = 0; i < 900; i++) { const u = rand() * TAU, v = 0.08 + rand() * 0.9; starPos.push(Math.cos(u) * Math.sqrt(1 - v * v) * 1100, v * 1100, Math.sin(u) * Math.sqrt(1 - v * v) * 1100); }
starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#FFFFFF", size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
scene.add(stars);

scene.fog = new THREE.Fog(PAL.day.fog, 180, 1250);
export const hemi = new THREE.HemisphereLight(PAL.day.hemiSky, PAL.day.hemiGround, PAL.day.hemiI);
export const sun = new THREE.DirectionalLight(PAL.day.sun, PAL.day.sunI);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 200 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
scene.add(hemi, sun, sun.target);

export function applySkyPalette(P, isNight) {
  skyU.top.value.set(P.top); skyU.mid.value.set(P.mid); skyU.hor.value.set(P.hor); skyU.sunCol.value.set(P.sun); skyU.sunAmt.value = isNight ? 0.25 : 0;
  skyU.belowDark.value = isNight ? 0.3 : 0;
  if (skyMat.toneMapped !== isNight) { skyMat.toneMapped = isNight; skyMat.needsUpdate = true; }   // night sky keeps its tone-mapped look
  scene.fog.color.set(P.fog); sun.color.set(P.sun); sun.intensity = P.sunI;
  hemi.color.set(P.hemiSky); hemi.groundColor.set(P.hemiGround); hemi.intensity = P.hemiI;
  stars.material.opacity = isNight ? 0.85 : 0;
}
/* the sun's shadow box follows the runner; the sky dome follows the camera */
export function followRunner(runnerPos, camPos) {
  sun.position.copy(runnerPos).addScaledVector(SUN_DIR, 90); sun.target.position.copy(runnerPos);
  sky.position.copy(camPos); stars.position.copy(camPos);
}
