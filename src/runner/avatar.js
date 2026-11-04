import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { scene } from "../scene/renderer.js";
import { runner, pelvis, bibTex } from "./fallbackRunner.js";
import { smooth } from "../utils.js";

export const avatar = { ready: false };
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3();
function turnBone(bone, axisWorld, angle) {
  if (!bone || !angle) return;
  bone.parent.getWorldQuaternion(_q).invert();
  _v.copy(axisWorld).applyQuaternion(_q).normalize();
  bone.quaternion.premultiply(_q2.setFromAxisAngle(_v, angle));
}
/* the hand-built runner stays hidden while the GLB loads; it only appears if the GLB fails or takes over 8 s */
pelvis.visible = false;
const showFallback = () => { if (!avatar.ready) pelvis.visible = true; };
const fallbackTimer = setTimeout(showFallback, 8000);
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
new GLTFLoader().load(`${import.meta.env.BASE_URL}assets/runner.glb`, (gltf) => {
  const model = gltf.scene;
  model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  model.scale.setScalar(1 / runner.scale.x);
  runner.add(model); runner.updateMatrixWorld(true);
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
  clearTimeout(fallbackTimer);
  pelvis.visible = false;
  fadeIn(runner);
  Object.assign(avatar, { ready: true, model, mixer, run, walk, idle, runClip, rArm: bone("RightArm"), rFore: bone("RightForeArm"), head: bone("Head") });
}, undefined, (err) => { clearTimeout(fallbackTimer); showFallback(); console.warn("Avatar not loaded, using the built-in runner.", err); });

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
