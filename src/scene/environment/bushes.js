import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { scene } from "../renderer.js";
import { dummy } from "../../utils.js";
import { manager } from "../loading.js";

/* BUSH MODEL — one GLB, instanced for the hedge and every bush clump.
   Its texture is bright lime; this colour multiplies it down to the lawn greens (swap it for seasons). */
export const BUSH_TINT = "#B4C2E0";

/* its own seeded random, so the model's jitter never shifts the layout seed in utils.js */
let seed = 4242;
export const jitter = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* load once: all meshes merged into one geometry, centred, base on y = 0, exactly 1 m tall */
const model = new Promise((resolve, reject) => {
  new GLTFLoader(manager).load(`${import.meta.env.BASE_URL}assets/nature/bush.glb`, (gltf) => {
    gltf.scene.updateMatrixWorld(true);
    const parts = []; let material = null;
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
      for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
      parts.push(g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()]));
      material ??= Array.isArray(o.material) ? o.material[0] : o.material;
    });
    const geo = parts.length === 1 ? parts[0] : mergeGeometries(parts);
    if (!geo || !material) return reject(new Error("bush.glb has no usable mesh"));
    geo.computeBoundingBox();
    const b = geo.boundingBox, h = b.max.y - b.min.y;
    geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
    geo.scale(1 / h, 1 / h, 1 / h);
    material.color.set(BUSH_TINT);
    resolve({ geo, material });
  }, undefined, reject);
});

/* spots: [x, groundY, z, rotY, height in metres, scale variation (default ±15%)] per bush.
   The procedural mesh is only shown if the model fails to load. */
export function placeBushes(spots, fallback) {
  model.then(({ geo, material }) => {
    const m = new THREE.InstancedMesh(geo, material, spots.length);
    spots.forEach(([x, y, z, rot, h, v = 0.15], i) => {
      dummy.position.set(x, y - 0.03, z); dummy.rotation.set(0, rot, 0); dummy.scale.setScalar(h * (1 - v + jitter() * 2 * v)); dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.castShadow = true; m.receiveShadow = true; scene.add(m);
  }).catch((err) => { console.warn("bush model unavailable, using procedural bushes", err); scene.add(fallback); });
}
