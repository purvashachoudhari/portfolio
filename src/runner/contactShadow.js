import * as THREE from "three";
import { tex } from "../scene/textures.js";

/* A soft contact shadow under the runner: a small blurred dark ellipse on the track, so she stays grounded on the light
   rubber (the sun is low, so her cast shadow falls long and thin away from her feet). It's a child of the runner group,
   so it follows her place and turn; its long axis runs along her running direction (the group's +z). Unlit, untoned,
   drawn over the track and its lane lines without writing depth. Sized in avatar heights. */
const blob = tex(128, 128, (x, w, h) => {
  const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.45, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, w, h);
}, false);

const Y = 0.047;                    // metres: the track is at 0.04, its lane lines at 0.043
const LONG = 0.5, WIDE = 0.32;      // the ellipse's length along her run and width across it, in avatar heights
const OPACITY = 0.42;

export function contactShadow(avatarH) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: blob, transparent: true, opacity: OPACITY, depthWrite: false, toneMapped: false, fog: false,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
  );
  m.scale.set(WIDE * avatarH, 1, LONG * avatarH);
  m.position.y = Y;
  m.renderOrder = 1;                // after the track and lines
  m.castShadow = false; m.receiveShadow = false;
  m.name = "contactShadow";
  return m;
}
