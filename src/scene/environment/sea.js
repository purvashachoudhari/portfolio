import * as THREE from "three";
import { TAU } from "../../utils.js";
import { scene } from "../renderer.js";
import { PAL, SUN_DIR } from "../sky.js";
import { manager } from "../loading.js";

const SEA_Y = -1.1;
/* one continuous sea: a huge shallow bowl centred on the island. Flat out to BOWL_FLAT m, then it curves up smoothly
   (zero slope where it starts) to BOWL_RIM m high at BOWL_R, so from the camera the water itself runs on up past the
   top edge of the screen: no horizon, no edge, no sky. */
const BOWL_FLAT = 180, BOWL_R = 1500, BOWL_RIM = 500, RINGS = 180, SEGS = 256;
const bowlY = (r) => (r <= BOWL_FLAT ? 0 : BOWL_RIM * ((r - BOWL_FLAT) / (BOWL_R - BOWL_FLAT)) ** 2);
function bowlGeometry() {
  const pos = [], idx = [];
  pos.push(0, SEA_Y, 0);
  for (let i = 1; i <= RINGS; i++) {
    const r = BOWL_R * (i / RINGS) ** 1.6;   // rings closer together near the island, wider apart far out
    for (let j = 0; j < SEGS; j++) { const a = (j / SEGS) * TAU; pos.push(Math.cos(a) * r, SEA_Y + bowlY(r), Math.sin(a) * r); }
  }
  const v = (i, j) => 1 + (i - 1) * SEGS + (j % SEGS);
  for (let j = 0; j < SEGS; j++) idx.push(0, v(1, j + 1), v(1, j));
  for (let i = 1; i < RINGS; i++) for (let j = 0; j < SEGS; j++) idx.push(v(i, j), v(i, j + 1), v(i + 1, j), v(i, j + 1), v(i + 1, j + 1), v(i + 1, j));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/* the look of the old three.js Water, without its planar mirror (which can't work on a curved surface):
   deep blue scatter, the reflected sky as a fixed colour (by day the light haze, pulled toward ocean blue and dimmed,
   exactly as before), Fresnel lightening toward the distance, the warm sun glint, and the same four scrolling layers
   of the water normal map. The waves are resampled at larger scales with distance (blended between octaves), so the
   texture keeps the same density on screen all the way up the bowl, with no stretching, flattening or seams. */
const DAY = { water: "#134A78", sun: "#FFE6C0", haze: "#BFDCF2", tint: "#2A6FC0", blend: 1, strength: 0.75 };
const NIGHT = { water: "#03121C", sun: "#AFC0F0" };
const normals = new THREE.TextureLoader(manager).load(`${import.meta.env.BASE_URL}textures/waternormals.jpg`);
normals.wrapS = normals.wrapT = THREE.RepeatWrapping;
const seaU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, THREE.UniformsLib.lights, {
  normalSampler: { value: null }, time: { value: 0 }, size: { value: 3 },
  sunColor: { value: new THREE.Color(DAY.sun) }, sunDirection: { value: SUN_DIR.clone() },
  waterColor: { value: new THREE.Color(DAY.water) },
  reflColor: { value: new THREE.Color() },   // the reflected sky's contribution (linear)
  specBase: { value: new THREE.Color() },    // what the sun glint is tinted by (the reflected sky)
  lodNear: { value: 60 }                     // up to this distance the waves are at their original scale
}]);
seaU.normalSampler.value = normals;
function setReflection(isNight, P) {
  if (isNight) {   // night: the raw (dark) sky, as before
    const hor = new THREE.Color(P.hor);
    seaU.reflColor.value.copy(hor).multiplyScalar(0.9); seaU.specBase.value.copy(hor);
  } else {         // day: haze luminance × ocean-blue tint × 1.6, then × strength × 0.9 (the old reflBlend = 1 path)
    const haze = new THREE.Color(DAY.haze), lum = haze.r * 0.299 + haze.g * 0.587 + haze.b * 0.114;
    seaU.reflColor.value.set(DAY.tint).multiplyScalar(lum * 1.6 * DAY.strength * 0.9); seaU.specBase.value.copy(haze);
  }
}
setReflection(false);
export const seaMat = new THREE.ShaderMaterial({
  uniforms: seaU, lights: true, fog: true,
  vertexShader: `
    varying vec3 vWorld; varying vec3 vNormalW;
    #include <common>
    #include <fog_pars_vertex>
    #include <shadowmap_pars_vertex>
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz;
      vNormalW = normalize(mat3(modelMatrix) * normal);
      vec4 mvPosition = viewMatrix * wp;
      gl_Position = projectionMatrix * mvPosition;
      #include <beginnormal_vertex>
      #include <defaultnormal_vertex>
      vec4 worldPosition = wp;
      #include <fog_vertex>
      #include <shadowmap_vertex>
    }`,
  fragmentShader: `
    uniform sampler2D normalSampler; uniform float time, size, lodNear;
    uniform vec3 sunColor, sunDirection, waterColor, reflColor, specBase;
    varying vec3 vWorld; varying vec3 vNormalW;
    vec4 getNoise(vec2 uv) {
      vec2 uv0 = (uv / 103.0) + vec2(time / 17.0, time / 29.0);
      vec2 uv1 = uv / 107.0 - vec2(time / -19.0, time / 31.0);
      vec2 uv2 = uv / vec2(8907.0, 9803.0) + vec2(time / 101.0, time / 97.0);
      vec2 uv3 = uv / vec2(1091.0, 1027.0) - vec2(time / 109.0, time / -113.0);
      vec4 noise = texture2D(normalSampler, uv0) + texture2D(normalSampler, uv1) + texture2D(normalSampler, uv2) + texture2D(normalSampler, uv3);
      return noise * 0.5 - 1.0;
    }
    #include <common>
    #include <packing>
    #include <bsdfs>
    #include <fog_pars_fragment>
    #include <lights_pars_begin>
    #include <shadowmap_pars_fragment>
    #include <shadowmask_pars_fragment>
    void main() {
      vec3 toEye = cameraPosition - vWorld; float dist = length(toEye); vec3 eyeDir = toEye / dist;
      /* waves: original scale near the island, then one octave larger per doubling of distance, blended smoothly */
      float f = log2(max(dist / lodNear, 1.0)), L = floor(f), t = f - L;
      vec2 uv = vWorld.xz * size;
      vec4 n0 = getNoise(uv * exp2(-L)), n1 = getNoise(uv * exp2(-L - 1.0));
      vec2 d = (n0.xy * (1.0 - t) + n1.xy * t) / sqrt((1.0 - t) * (1.0 - t) + t * t);   // keeps the ripple strength even across octaves
      float up = n0.z * (1.0 - t) + n1.z * t;
      /* bend the ripples onto the bowl's surface */
      vec3 N = normalize(vNormalW), T = normalize(cross(N, vec3(0.0, 0.0, 1.0))), B = cross(T, N);
      vec3 n = normalize(N * up + T * d.x * 1.5 + B * d.y * 1.5);
      /* sun: glint + a little diffuse, as in three.js Water (shiny 100, spec 2, diffuse 0.5) */
      vec3 refl = normalize(reflect(-sunDirection, n));
      vec3 specularLight = pow(max(0.0, dot(eyeDir, refl)), 100.0) * sunColor * 2.0;
      vec3 diffuseLight = max(dot(sunDirection, n), 0.0) * sunColor * 0.5;
      float theta = max(dot(eyeDir, n), 0.0);
      float reflectance = 0.3 + 0.7 * pow(1.0 - theta, 5.0);
      vec3 scatter = theta * waterColor;
      vec3 albedo = mix((sunColor * diffuseLight * 0.3 + scatter) * getShadowMask(), vec3(0.1) + reflColor + specBase * specularLight, reflectance);
      gl_FragColor = vec4(albedo, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`
});
const sea = new THREE.Mesh(bowlGeometry(), seaMat);
sea.frustumCulled = false;   // like the old Water, the sea takes no cast shadows
scene.add(sea);

export function updateSea(t) { seaU.time.value = t * 0.8; }
/* day: deep ocean blue with a warm sun glint; night: dark water with a cool moon path, the whole bowl darkened */
export function setSeaPalette(P, isNight) {
  const C = isNight ? NIGHT : DAY;
  seaU.waterColor.value.set(C.water); seaU.sunColor.value.set(C.sun);
  setReflection(isNight, P);
}
