import * as THREE from "three";
import { PI, TAU } from "../../utils.js";
import { Water } from "three/examples/jsm/objects/Water.js";
import { scene, renderer } from "../renderer.js";
import { PAL, SUN_DIR } from "../sky.js";

function waterNormals() {
  const N = 256, c = document.createElement("canvas"); c.width = c.height = N;
  const x = c.getContext("2d"), img = x.createImageData(N, N), H = new Float32Array(N * N);
  const waves = [[3, 1, 1], [1, 4, 0.8], [5, -2, 0.5], [-3, 6, 0.35], [8, 3, 0.25], [-7, -5, 0.2]];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let v = 0; waves.forEach(([a, b, amp], k) => (v += amp * Math.sin(((i * a + j * b) / N) * TAU + k * 1.7)));
    H[j * N + i] = v;
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const dx = H[j * N + ((i + 1) % N)] - H[j * N + ((i - 1 + N) % N)], dy = H[((j + 1) % N) * N + i] - H[((j - 1 + N) % N) * N + i];
    const nx = -dx * 0.9, ny = -dy * 0.9, nz = 1, l = Math.hypot(nx, ny, nz), p = (j * N + i) * 4;
    img.data[p] = (nx / l * 0.5 + 0.5) * 255; img.data[p + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[p + 2] = (nz / l * 0.5 + 0.5) * 255; img.data[p + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(90, 90); return t;
}
const SEA_Y = -1.1;
/* day sea: how far the mirrored (warm) sky is pulled toward blue (0–1), the blue it's pulled to, and the reflection strength */
const SEA_REFL = { tint: "#2A6FC0", blend: 1, strength: 0.75 };
/* realistic sea: three.js Water (mirror reflection + Fresnel + sun glint), tied to the sun.
   Phones get a lower-resolution reflection; without WebGL 2 we keep the simple material. */
const mobile = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
const weak = !renderer.capabilities.isWebGL2;
let water = null, seaNormal = null;
export let seaMat;
if (!weak) {
  const normals = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}textures/waternormals.jpg`, (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
  normals.wrapS = normals.wrapT = THREE.RepeatWrapping;
  const res = mobile ? 256 : 512;
  water = new Water(new THREE.PlaneGeometry(2600, 2600), {
    textureWidth: res, textureHeight: res, waterNormals: normals,
    sunDirection: SUN_DIR.clone(), sunColor: "#FFE6C0", waterColor: "#134A78",
    distortionScale: 2.6, fog: scene.fog !== undefined
  });
  water.material.uniforms.size.value = 3;
  /* keep the golden-hour sky from turning the sea orange: by day the mirrored sky is blended toward ocean blue
     and dimmed a little; the warm sun glint (the specular term) still uses the true reflection */
  Object.assign(water.material.uniforms, { reflTint: { value: new THREE.Color(SEA_REFL.tint) }, reflBlend: { value: SEA_REFL.blend }, reflStrength: { value: SEA_REFL.strength } });
  water.material.fragmentShader = water.material.fragmentShader
    .replace("uniform vec3 waterColor;", "uniform vec3 waterColor;\nuniform vec3 reflTint;\nuniform float reflBlend;\nuniform float reflStrength;")
    .replace("( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight )",
      "( vec3( 0.1 ) + mix( reflectionSample, dot( reflectionSample, vec3( 0.299, 0.587, 0.114 ) ) * reflTint * 1.6, reflBlend ) * reflStrength * 0.9 + reflectionSample * specularLight )");
  water.rotation.x = -PI / 2; water.position.y = SEA_Y; scene.add(water);
  seaMat = water.material;
} else {
  seaNormal = waterNormals();
  seaMat = new THREE.MeshPhongMaterial({ color: PAL.day.sea, specular: PAL.day.spec, shininess: 90, normalMap: seaNormal, normalScale: new THREE.Vector2(0.55, 0.55) });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600), seaMat);
  sea.rotation.x = -PI / 2; sea.position.y = SEA_Y; scene.add(sea);
}

export function updateSea(t) {
  if (water) water.material.uniforms.time.value = t * 0.8;
  else seaNormal.offset.set(t * 0.004, t * 0.0025);
}
/* day: deep ocean blue with a warm sun glint; night: dark water with a cool moon path (unchanged) */
export function setSeaPalette(P, isNight) {
  if (water) {
    const u = water.material.uniforms;
    u.waterColor.value.set(isNight ? "#03121C" : "#134A78");
    u.sunColor.value.set(isNight ? "#AFC0F0" : "#FFE6C0");
    u.reflBlend.value = isNight ? 0 : SEA_REFL.blend; u.reflStrength.value = isNight ? 1 : SEA_REFL.strength;
    u.distortionScale.value = isNight ? 1.8 : 2.6;
  } else { seaMat.color.set(P.sea); seaMat.specular.set(P.spec); }
}
