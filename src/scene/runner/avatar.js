import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { scene } from "../renderer.js";
import { tex } from "../textures.js";
import { smooth, TAU } from "../../utils.js";
import { contactShadow } from "./contactShadow.js";
import { manager } from "../loading.js";

/* the runner is the Meshy avatar only: this group is placed and turned each frame, and the GLB is added to it once loaded.
   Until then (or if it fails to load) no runner shows; the scene and UI keep working. */
export const runner = new THREE.Group();
scene.add(runner);
/* race bib pinned to her chest */
const bibTex = tex(256, 192, (x, w, h) => {
  x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, w, h); x.fillStyle = "#FF6B57"; x.fillRect(0, 0, w, 34);
  x.fillStyle = "#FFFFFF"; x.font = "800 20px 'Archivo', sans-serif"; x.textAlign = "center"; x.fillText("SEASIDE 10K", w / 2, 24);
  x.fillStyle = "#1C2230"; x.font = "88px 'Archivo Black', sans-serif"; x.fillText("2026", w / 2, 122);
  x.font = "800 24px 'Archivo', sans-serif"; x.fillText("PURVASHA", w / 2, 166);
  x.fillStyle = "#C9C4BC"; [[12, 46], [w - 12, 46], [12, h - 12], [w - 12, h - 12]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 5, 0, TAU); x.fill(); });
}, false);

export const avatar = { ready: false };
/* the runner's standing height in metres, measured from runner.glb's bounding box once it loads
   (things sized "in avatar heights", like the Work standee, scale with it). 1.7 m if it fails to load. */
export const AVATAR_FALLBACK_H = 1.7;
let setHeight;
export const avatarHeight = new Promise((r) => (setHeight = r));
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3();
function turnBone(bone, axisWorld, angle) {
  if (!bone || !angle) return;
  bone.parent.getWorldQuaternion(_q).invert();
  _v.copy(axisWorld).applyQuaternion(_q).normalize();
  bone.quaternion.premultiply(_q2.setFromAxisAngle(_v, angle));
}
/* fade the loaded avatar in over ~0.3 s */
function fadeIn(root) {
  const mats = []; root.traverse((o) => { if (o.isMesh) [].concat(o.material).forEach((m) => { if (!mats.includes(m)) mats.push(m); }); });
  const saved = mats.map((m) => [m.transparent, m.opacity]);
  mats.forEach((m) => { m.transparent = true; m.opacity = 0; m.needsUpdate = true; });
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / 300);
    mats.forEach((m, i) => (m.opacity = saved[i][1] * k));
    if (k < 1) requestAnimationFrame(step);
    else mats.forEach((m, i) => { m.transparent = saved[i][0]; m.needsUpdate = true; });
  };
  requestAnimationFrame(step);
}
new GLTFLoader(manager).load(`${import.meta.env.BASE_URL}assets/runner.glb`, (gltf) => {
  const model = gltf.scene;
  model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  runner.add(model); runner.updateMatrixWorld(true);
  { const b = new THREE.Box3().setFromObject(model), h = b.max.y - b.min.y, av = h > 0.5 && h < 5 ? h : AVATAR_FALLBACK_H;
    setHeight(av);
    runner.add(contactShadow(av)); }   // a soft dark ellipse under her (contactShadow.js); it fades in with her
  const bone = (n) => model.getObjectByName(`mixamorig${n}`) || model.getObjectByName(`mixamorig:${n}`);
  const find = (n) => gltf.animations.find((a) => a.name.toLowerCase().includes(n));
  const mixer = new THREE.AnimationMixer(model);
  const runClip = find("run"), walkClip = find("walk") || runClip;
  const run = mixer.clipAction(runClip), walk = mixer.clipAction(walkClip);
  /* a standing pose: the walk cycle held at its passing position */
  const idle = mixer.clipAction(walkClip.clone());
  idle.time = walkClip.duration * 0.27; idle.timeScale = 0;
  [run, walk, idle].forEach((a) => { a.play(); a.setEffectiveWeight(0); });
  idle.setEffectiveWeight(1);

  /* pin the race bib to her chest (it also covers the logo on the top) */
  const chest = bone("Spine2");
  if (chest) {
    const meshes = []; model.traverse((o) => { if (o.isMesh) meshes.push(o); });
    const box = new THREE.Box3().setFromObject(model), h = box.max.y - box.min.y;
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(model.getWorldQuaternion(new THREE.Quaternion())).normalize();
    const centre = (bone("Spine1") || chest).getWorldPosition(new THREE.Vector3());
    const y = centre.y + 0.035;
    const rc = new THREE.Raycaster(new THREE.Vector3(centre.x, y, centre.z).addScaledVector(fwd, 2), fwd.clone().negate());
    const hit = rc.intersectObjects(meshes, false)[0];
    const front = hit ? hit.point : new THREE.Vector3(centre.x, y, centre.z).addScaledVector(fwd, 0.12);
    const bibMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.165, 0.12), new THREE.MeshStandardMaterial({ map: bibTex, roughness: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
    bibMesh.castShadow = true;
    scene.add(bibMesh); bibMesh.position.copy(front).addScaledVector(fwd, 0.018);
    bibMesh.lookAt(bibMesh.position.clone().add(fwd));
    chest.attach(bibMesh);
  }
  fadeIn(runner);
  Object.assign(avatar, { ready: true, model, mixer, run, walk, idle, runClip, rArm: bone("RightArm"), rFore: bone("RightForeArm"), head: bone("Head") });
}, undefined, (err) => { setHeight(AVATAR_FALLBACK_H); console.error("Avatar (runner.glb) failed to load; running without a runner.", err); });

export function driveAvatar(dt, speed, wave, waveT, five) {
  const A = avatar;
  const t1 = smooth(0.05, 1.1, speed), t2 = smooth(1.8, 3.6, speed);
  A.idle.setEffectiveWeight(1 - t1); A.walk.setEffectiveWeight(t1 * (1 - t2)); A.run.setEffectiveWeight(t1 * t2);
  A.walk.timeScale = Math.max(0.5, Math.min(1.8, speed / 1.4));
  A.run.timeScale = Math.max(0.7, Math.min(1.9, speed / 5.5));
  /* undo last frame's wave/high-five so it never stacks up */
  if (A.saved) { A.rArm.quaternion.copy(A.saved[0]); A.rFore.quaternion.copy(A.saved[1]); }
  A.mixer.update(dt);
  A.saved = [A.rArm.quaternion.clone(), A.rFore.quaternion.clone()];
  /* procedural wave + high-five on top of the clips */
  /* (no extra arm moves — she just runs and stands) */
}
