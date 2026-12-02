import * as THREE from "three";

/* every file the island's first frame needs (runner.glb, bush.glb, the water normals) loads through this one manager.
   island.js waits for whenLoaded() before it draws its first frame, so nothing is ever drawn half-loaded.
   A failed file still counts as done (the scene shows without it). */
export const manager = new THREE.LoadingManager();
/* on the landing the preloader (src/scene/preloader.js) has loaded runner.glb already, or is loading it: with the cache on,
   this load reuses that one instead of downloading it twice. The preloader switches the cache off and clears it when it's done */
if (document.documentElement.classList.contains("is-loading")) THREE.Cache.enabled = true;
let started = false, done = false, resolveLoaded;
const loaded = new Promise((r) => (resolveLoaded = r));
manager.onStart = () => (started = true);
manager.onLoad = () => { done = true; resolveLoaded(); };
/* call once every scene module has been imported (each starts its loads when it's imported) */
export function whenLoaded() {
  if (!started || done) resolveLoaded();   // nothing to wait for
  return loaded;
}
