import * as THREE from "three";
import { scene, renderer } from "../renderer.js";
import { textTex } from "../textures.js";
import { at, WALL } from "../course.js";
import { std, reduce, PI } from "../../utils.js";
import { nightFaces } from "./gantries.js";
import { avatarHeight, AVATAR_FALLBACK_H } from "../../runner/avatar.js";

/* A CHECKPOINT POLE BANNER (every station with style "standee"): a slim graphite pole planted straight in the outer
   lawn on the sea side (the runner's left), with a fabric banner hung from it on two short arms, top
   and bottom. The banner reaches in from the pole toward the track; its edge on the pole is held still and its free
   edge (the track side) ripples softly in the wind. Its face is square to the path, facing the oncoming runner and the
   camera, like the old standees. The station word runs up it, bottom to top. Its data card and button (rows, cta) are
   HTML beside the free edge, made in src/ui/hud.js. (The board standees this replaced: git tag "board-standees".)

   Everything is built in AVATAR HEIGHTS (1 unit = the runner's height, measured from runner.glb once it loads) and
   scaled by it. Local frame: x = 0 at the pole, +x into the track; y = 0 at track level; +z toward the runner.

   ONE SIZE FOR ALL: every banner is the same size and every label the same font size, set by the longest word
   (PLAYGROUND) so it fits along the banner with MARGIN at each end (fitAll). */
const POLE_H = 3.25;                        // pole top above the track: ~3.3 avatar heights above the lawn there (~0.08 down)
const POLE_FOOT = -0.15;                    // the pole's foot, below the track level: well down into the sloping lawn
const POLE_R = 0.022, CAP_R = 0.036;        // pole radius, round cap on top
const ARM = 0.12, ARM_R = 0.011;            // arm length from the pole's centre to the banner's held edge, arm radius
const BW = 0.75, BH = 2.6;                  // the banner's width and height
const TOP = 3.15;                           // the banner's top (and the top arm) above the track
const BOTTOM = TOP - BH;                    // ~0.55: ~0.94 m up, clear of a runner's hands at the track edge
const EDGE = ARM + BW;                      // the free edge's x
/* the wind: the held edge still, the amplitude growing toward the free edge; two sines along the height and time */
const AMP = 0.06 * BW;                      // the most the free edge moves out of the banner's plane
const HZ = 0.6;                             // the main ripple's frequency
/* the pole stands POLE_D metres out from the centreline, in the outer lawn (which starts at the track's edge, 2.8), AHEAD
   metres along the run from the checkpoint. Negative: 1 m BEFORE it, toward the camera, so that from the checkpoint
   pose (the default camera with her stopped at the station) the banner's top sits low enough to clear the hero
   subtitle: ~320 px down on a 1440×900 desktop, against a subtitle ending ~275 px. Further along the run it would
   sit higher on screen, not lower (at 1.5 m past: ~290 px). */
const POLE_D = WALL + 0.25 + 0.45;
const AHEAD = -1.0;
/* the banner's graphic, design px (2× when drawn) */
const DW = 300, DH = Math.round((DW * BH) / BW);
const FONT = 150;                           // the size the labels are measured at; the drawn size is size.font
const MARGIN = 0.08;                        // of the banner's height, clear at each end of the longest label
const CLOTH = "#F7F9FC", BRAND = "#1F5A8E";

const size = { font: 110 };                 // until the display font has loaded and been measured
const all = [];

const fontReady = document.fonts ? document.fonts.load("150px 'Archivo Black'").catch(() => {}) : Promise.resolve();
const setFont = (x, px) => { x.font = `${px}px 'Archivo Black', sans-serif`; if ("letterSpacing" in x) x.letterSpacing = `${(-3 * px) / 150}px`; };
const measurer = document.createElement("canvas").getContext("2d");
const lengthPerPx = (word) => { setFont(measurer, FONT); return measurer.measureText(word).width / FONT; };

/* a very faint weave, drawn once and laid under every banner's word: fine warp and weft lines and a little grain */
const weave = document.createElement("canvas");
weave.width = DW * 2; weave.height = DH * 2;
{
  const x = weave.getContext("2d"), w = weave.width, h = weave.height;
  for (let y = 0; y < h; y += 3) { x.fillStyle = `rgba(30,40,60,${0.012 + Math.random() * 0.012})`; x.fillRect(0, y, w, 1); }
  for (let c = 0; c < w; c += 3) { x.fillStyle = `rgba(30,40,60,${0.010 + Math.random() * 0.010})`; x.fillRect(c, 0, 1, h); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0,0.025)" : "rgba(255,255,255,0.05)"; x.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
}

/* the front: white cloth with the weave, the word in brand blue up the middle, bottom to top, centred along the height
   and across the width. Mipmapped, trilinear and at the GPU's full anisotropy, so the type stays crisp at a distance */
function frontTex(word) {
  const paint = (x) => {
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = CLOTH; x.fillRect(0, 0, DW * 2, DH * 2);
    x.drawImage(weave, 0, 0);
    x.setTransform(2, 0, 0, 2, 0, 0);
    x.save();
    x.translate(DW / 2, DH / 2); x.rotate(-PI / 2);
    setFont(x, size.font);
    x.fillStyle = BRAND; x.textAlign = "center"; x.textBaseline = "alphabetic";
    const m = x.measureText(word);
    x.fillText(word, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);   // the capitals centred across the width
    x.restore();
  };
  const t = textTex(DW * 2, DH * 2, paint);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  fontReady.then(() => { paint(t.image.getContext("2d")); t.needsUpdate = true; });
  return t;
}

/* the cloth: a 20 × 40 plane from the held edge (x = ARM) to the free edge, bent in the vertex shader. The bend is out of
   the plane (z) only, so the held edge never moves; the normals come from the bend's slope, so the folds catch the light.
   One double-sided material: the front shows the graphic, the back plain brand blue (gl_FrontFacing) */
const time = { value: 0 };
const clothGeometry = new THREE.PlaneGeometry(BW, BH, 20, 40).translate(ARM + BW / 2, BOTTOM + BH / 2, 0);
const WAVE_GLSL = /* glsl */ `
uniform float uTime;
float clothWave(vec2 p) {
  float u = clamp((p.x - ${ARM.toFixed(4)}) / ${BW.toFixed(4)}, 0.0, 1.0);
  float w = ${(2 * PI * HZ).toFixed(4)} * uTime;
  /* two sines along the height and time (and drifting out toward the free edge), the second slower and finer */
  float s = 0.65 * sin(2.6 * p.y + 4.2 * u - w) + 0.35 * sin(5.3 * p.y - 2.1 * u - 0.63 * w + 1.7);
  return ${AMP.toFixed(4)} * u * u * s;
}`;
function clothMaterial(map) {
  const m = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: "#FFFFFF", emissiveIntensity: 0, roughness: 0.9, side: THREE.DoubleSide });
  const back = { value: new THREE.Color(BRAND) };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time; sh.uniforms.uBack = back;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>\n${WAVE_GLSL}`)
      .replace("#include <beginnormal_vertex>", reduce ? "#include <beginnormal_vertex>" : /* glsl */ `
        const float e = 0.01;
        float z0 = clothWave(position.xy);
        vec3 objectNormal = normalize(vec3(-(clothWave(position.xy + vec2(e, 0.0)) - z0) / e, -(clothWave(position.xy + vec2(0.0, e)) - z0) / e, 1.0));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3(tangent.xyz);
        #endif`)
      .replace("#include <begin_vertex>", reduce ? "#include <begin_vertex>" : "vec3 transformed = vec3(position.xy, position.z + clothWave(position.xy));");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uBack;")
      .replace("#include <map_fragment>", /* glsl */ `
        #ifdef USE_MAP
          diffuseColor *= gl_FrontFacing ? texture2D(map, vMapUv) : vec4(uBack, 1.0);
        #endif`)
      .replace("#include <emissivemap_fragment>", /* glsl */ `
        #ifdef USE_EMISSIVEMAP
          totalEmissiveRadiance *= gl_FrontFacing ? texture2D(emissiveMap, vEmissiveMapUv).rgb : uBack;
        #endif`);
  };
  return m;
}

export function standee(st) {
  const q = at(st.s + AHEAD);
  const g = new THREE.Group();
  g.position.set(q.x + q.ox * POLE_D, 0, q.z + q.oz * POLE_D);
  g.rotation.y = Math.atan2(-q.fx, -q.fz);   // local +z faces back down the course at the runner, +x points into the track

  const board = new THREE.Group(); g.add(board);   // in avatar heights; the card's anchor follows it
  const metal = std("#2B2F36", { roughness: 0.45, metalness: 0.5 });
  /* the pole: straight down into the lawn (no base plate; the lawn slopes to ~0.13 m below the track here) up to POLE_H,
     a round cap on top */
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(POLE_R, POLE_R, POLE_H - POLE_FOOT, 16), metal);
  pole.position.y = (POLE_H + POLE_FOOT) / 2; board.add(pole);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(CAP_R, 16, 12), metal);
  cap.position.y = POLE_H; board.add(cap);
  /* the two arms, from the pole out to the banner's held edge, at its top and bottom */
  for (const y of [TOP, BOTTOM]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(ARM_R, ARM_R, ARM + ARM_R, 10), metal);
    arm.rotation.z = PI / 2; arm.position.set((ARM + ARM_R) / 2, y, 0); board.add(arm);
  }
  /* the banner */
  const word = st.label.toUpperCase();
  const mat = clothMaterial(frontTex(word));
  nightFaces.push(mat);   // floodlit at night, like the gantry banners (the back glows its own blue)
  const cloth = new THREE.Mesh(clothGeometry, mat);
  if (!reduce) cloth.onBeforeRender = () => { time.value = performance.now() / 1000; };
  board.add(cloth);

  /* the data card + pill (HTML in 3D, src/ui/hud.js), in board units: in the banner's base plane (it never ripples),
     its clip frame starting at the free edge, its top level with the banner's top, 1.68 avatar heights wide (560 CSS
     px). The pill's bottom stays above her head (1 avatar height, plus a little). mid: the banner's middle, for the
     on-screen check. hud.js lays it out again whenever v changes */
  const ui = { edge: EDGE, top: TOP, mid: (TOP + BOTTOM) / 2, z: 0.005, width: 1.68, minBottom: 1.15, v: 0 };

  const s = { board, cloth, mat, word, ui };
  all.push(s);
  board.scale.setScalar(AVATAR_FALLBACK_H);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(g);
  if (all.length === 1) {   // once, after all the stations are made
    queueMicrotask(fitAll);
    fontReady.then(fitAll);
    avatarHeight.then((av) => all.forEach((x) => x.board.scale.setScalar(av)));
  }
  return { group: board, ui };
}

/* the shared label size: the longest label (PLAYGROUND) fits along the banner with MARGIN of its height clear at each
   end, and no word is thicker than the banner's width allows. Every label uses it */
function fitAll() {
  if (!all.length) return;
  const per = Math.max(...all.map((s) => lengthPerPx(s.word)));   // the longest label, per px of font size
  const font = Math.floor(Math.min(((1 - 2 * MARGIN) * DH) / per, DW * 0.62));
  if (font === size.font) return;
  size.font = font;
  for (const s of all) {
    const old = s.mat.map;
    s.mat.map = s.mat.emissiveMap = frontTex(s.word);
    old?.dispose();
    s.mat.needsUpdate = true;
  }
}
