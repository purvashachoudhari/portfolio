import * as THREE from "three";
import { $ } from "../utils.js";

export const canvas = $("gl");
function createRenderer() {
  try { return new THREE.WebGLRenderer({ canvas, antialias: true }); }
  catch (e) { $("nogl").hidden = false; $("nogl").style.display = "flex"; throw e; }
}
export const renderer = createRenderer();
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
/* any pixel the sky dome doesn't cover (or a frame before it draws) is the same sky blue as the page behind and the loader,
   never WebGL's default black */
export const SKY_BLUE = "#5677AB";
renderer.setClearColor(SKY_BLUE, 1);

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 2000);

export function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w < 820 ? 62 : 45; camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize); resize();
/* called right before every render: if the canvas's on-screen size changed and the resize event hasn't arrived yet
   (it can lag on phones and in emulators), resize now, so a frame is never drawn stretched from the old size */
export function syncSize() {
  const pr = renderer.getPixelRatio(), w = canvas.clientWidth, h = canvas.clientHeight;
  if (w && h && (canvas.width !== Math.round(w * pr) || canvas.height !== Math.round(h * pr))) resize();
}
