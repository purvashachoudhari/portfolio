import * as THREE from "three";

/* every file the island's first frame needs (runner.glb, bush.glb, the water normals) loads through this one manager.
   island.js waits for whenLoaded() before it draws its first frame, so nothing is ever drawn half-loaded.
   A failed file still counts as done (the scene shows without it), and a safety timeout means a stalled
   request can never keep the loader up for ever. */
export const manager = new THREE.LoadingManager();
const SAFETY_MS = 10000;
let started = false, done = false, resolveLoaded;
const loaded = new Promise((r) => (resolveLoaded = r));
manager.onStart = () => (started = true);
manager.onLoad = () => { done = true; resolveLoaded(); };
/* call once every scene module has been imported (each starts its loads when it's imported) */
export function whenLoaded() {
  if (!started || done) resolveLoaded();   // nothing to wait for
  setTimeout(resolveLoaded, SAFETY_MS);
  return loaded;
}
