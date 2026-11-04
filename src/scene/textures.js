import * as THREE from "three";

/* draw into a canvas and wrap it as a texture */
export function tex(w, h, draw, repeat = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
export const textTex = (w, h, draw) => tex(w, h, draw, false);

/* light mown grass with subtle stripes (the park and the lawn outside the wall) */
export function grassTex(repeatV) {
  const t = tex(128, 128, (x, w, h) => {
    x.fillStyle = "#7DB85A"; x.fillRect(0, 0, w, h);
    x.fillStyle = "rgba(255,255,255,.14)"; x.fillRect(0, 0, w, h / 2);
    for (let i = 0; i < 4000; i++) { const g = 140 + Math.random() * 70; x.fillStyle = `rgba(${g * 0.5},${g},${g * 0.35},${Math.random() * 0.35})`; x.fillRect(Math.random() * w, Math.random() * h, 1, 2); }
  });
  t.repeat.set(1 / 4, repeatV); return t;
}
