import * as THREE from "three";

/* Framing runner.glb in a small side-on canvas, shared by the landing's preloader (src/scene/preloader.js) and the inner
   pages' track progress runner (src/scene/runner/miniRunner.js).
     rootLock(model)                          → pin(): call after every mixer update; she runs on the spot
     measureRunner(model, holder, mixer, clip, pin) → { h, stride }: her real extent; puts her feet at y = 0 (holder) */
const HEAD_ALLOW = 0.12;     // headroom above the top bone, × her height, when the skeleton stops at the head/neck joint
const HEADTOP_ALLOW = 0.02;  // ...and when it has a head-top end bone (runner.glb does: that bone is the top of her skull)
const SOLE_ALLOW = 0.02;     // the soles sit this far (× her height) below the lowest foot/toe bone
const SAMPLES = 12;          // run-cycle poses measured
const v = new THREE.Vector3(), hipsNow = new THREE.Vector3();

/* jog on the spot: whatever the clip does to her hips sideways or forwards, move the model back so the hips stay where
   they were when this was called (the clip's first frame; the up-and-down bob is kept) */
export function rootLock(model) {
  const hips = model.getObjectByName("mixamorigHips") || model.getObjectByName("mixamorig:Hips");
  const hips0 = new THREE.Vector3();
  if (hips) { model.updateMatrixWorld(true); hips.getWorldPosition(hips0); }
  return () => {
    if (!hips) return;
    model.position.set(0, 0, 0); model.updateMatrixWorld(true);
    hips.getWorldPosition(hipsNow);
    model.position.set(hips0.x - hipsNow.x, 0, hips0.z - hipsNow.z);
  };
}

/* her real extent, from the skeleton (not the bind-pose mesh box, which the run cycle overshoots) over a whole cycle:
   top = highest bone + head allowance, bottom = lowest foot/toe bone − sole allowance, stride = widest bone spread on z
   (side-on, z is across the screen). The holder is offset so her soles are at y = 0, centred on x and z */
export function measureRunner(model, holder, mixer, clip, pin) {
  const bones = []; model.traverse((o) => o.isBone && bones.push(o));
  if (!bones.length) {
    const b = new THREE.Box3().setFromObject(model, true);
    holder.position.set(0, -b.min.y, 0);
    return { h: b.max.y - b.min.y, stride: b.max.z - b.min.z };
  }
  const feet = bones.filter((o) => /foot|toe/i.test(o.name));
  let top = -Infinity, topBone = null, low = Infinity, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < (clip ? SAMPLES : 1); i++) {
    if (clip) { mixer.setTime((clip.duration * i) / SAMPLES); pin(); }
    model.updateMatrixWorld(true);
    for (const o of bones) {
      o.getWorldPosition(v);
      if (v.y > top) { top = v.y; topBone = o; }
      if ((feet.length ? feet.includes(o) : true) && v.y < low) low = v.y;
      minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x); minZ = Math.min(minZ, v.z); maxZ = Math.max(maxZ, v.z);
    }
  }
  const raw = top - low, allow = /headtop|head_?end/i.test(topBone.name) ? HEADTOP_ALLOW : HEAD_ALLOW;
  const bottom = low - raw * SOLE_ALLOW;
  holder.position.set(-(minX + maxX) / 2, -bottom, -(minZ + maxZ) / 2);
  if (clip) { mixer.setTime(0); pin(); }   // back to the clip's first frame
  return { h: top + raw * allow - bottom, stride: maxZ - minZ };
}
