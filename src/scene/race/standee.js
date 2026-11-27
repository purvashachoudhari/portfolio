import * as THREE from "three";
import { scene, renderer } from "../renderer.js";
import { textTex } from "../textures.js";
import { at, WALL, PATH_OUT } from "../course.js";
import { std, PI } from "../../utils.js";
import { nightFaces } from "./gantries.js";
import { avatarHeight, AVATAR_FALLBACK_H } from "../../runner/avatar.js";

/* THE WORK STANDEE (Figma "Work Standee — design"): a slim sign on two thin legs, an inverted U straddling the low
   seawall on the runner's left: one leg on the track edge, one on the lawn outside the wall, a clear gap over the wall
   between them. Just ahead of the Work checkpoint, its face square to the path (facing the runner and the camera head on,
   parallel to her back), upright.
   The board is built in AVATAR HEIGHTS (1 unit = the runner's height, measured from runner.glb once it loads) and
   scaled by it; the legs are in metres, since they have to land on the real wall and track. */
const TOP = 3.2, BOTTOM = 1.0;              // board top / bottom edge above the track (avatar heights); the wall is ~0.47
const W = 1.1, D = 0.06, LEG = 0.05;        // board width and depth, leg width (avatar heights)
const PX = 395 / W;                         // design px per avatar height (the face is 395 design px wide)
const DW = 395, DH = Math.round((TOP - BOTTOM) * PX);   // the face in design px (395 × 790)
const DROP = 150 / PX;                      // the slanted top drops 150 design px, from the track side down to the outer side
const AHEAD = 1.5;                          // metres past the checkpoint, along the run
const BRAND = "#1F5A8E";
/* the triangle pattern is drawn a little larger and softer than the Figma asset, so it holds up at a distance */
const PAT_SCALE = 1.2, PAT_SOFT = "blur(0.6px)";
const drawPattern = (x, pat) => { if (!pat) return; x.save(); x.filter = PAT_SOFT; x.drawImage(pat, 0, 0, 390 * PAT_SCALE, 1150 * PAT_SCALE); x.restore(); };

/* the silhouette (Figma's mask path, M0 150 L360 0 V… H0 Z, at the board's size): local +x is the track side, where the
   top is high */
function silhouette() {
  const s = new THREE.Shape();
  s.moveTo(-W / 2, BOTTOM); s.lineTo(W / 2, BOTTOM); s.lineTo(W / 2, TOP); s.lineTo(-W / 2, TOP - DROP); s.closePath();
  return s;
}
/* a flat face in the silhouette's outline, UVs spanning the full board rectangle (mirrored for the back) */
function faceGeometry(mirror) {
  const g = new THREE.ShapeGeometry(silhouette()), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + W / 2) / W; uv.setXY(i, mirror ? 1 - u : u, (p.getY(i) - BOTTOM) / (TOP - BOTTOM)); }
  return g;
}

const img = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
const base = import.meta.env.BASE_URL;
const patterns = { front: img(`${base}assets/standee/pattern-front.svg`), back: img(`${base}assets/standee/pattern-back.svg`) };

/* one canvas texture per face, drawn at 2× the design px; redrawn once when the pattern and the display font are in.
   Mipmapped, trilinear and at the GPU's full anisotropy, so the fine pattern doesn't shimmer (moiré) as the camera moves */
function faceTexture(draw, pattern) {
  let pat = null;
  const paint = (x) => { x.setTransform(2, 0, 0, 2, 0, 0); draw(x, pat); };
  const t = textTex(DW * 2, DH * 2, paint);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  Promise.all([pattern, document.fonts?.load("150px 'Archivo Black'").catch(() => {})]).then(([p]) => {
    pat = p; paint(t.image.getContext("2d")); t.needsUpdate = true;
  });
  return t;
}
/* front: white, the grey triangle pattern, a big vertical WORK bottom right reading bottom to top. Nothing else.
   (Figma: the rotated text box centred 95.5 px in from the right edge and 281 px up from the bottom) */
const frontTex = () => faceTexture((x, pat) => {
  x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, DW, DH);
  drawPattern(x, pat);
  x.save();
  x.translate(DW - 95.5, DH - 281); x.rotate(-PI / 2);
  x.font = "150px 'Archivo Black', sans-serif"; if ("letterSpacing" in x) x.letterSpacing = "-3px";
  x.fillStyle = BRAND; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("WORK", 0, 0);
  x.restore();
}, patterns.front);
/* back: brand blue, the pattern in white at low opacity, a small white WORK bottom left (Figma: 30 px in, 90 px up) */
const backTex = () => faceTexture((x, pat) => {
  x.fillStyle = BRAND; x.fillRect(0, 0, DW, DH);
  drawPattern(x, pat);
  x.font = "56px 'Archivo Black', sans-serif"; x.fillStyle = "#FFFFFF"; x.textAlign = "left"; x.textBaseline = "top";
  x.fillText("WORK", 30, DH - 90);
}, patterns.back);

/* the seawall: its track-side face at PATH_OUT, its top 1.05 m deep (to the lip, seawall.js); the lawn outside it
   slopes from 0.25 m (tucked under the wall) down to -0.85 m over 7.3 m */
const LIP = WALL + 0.25;
const lawnY = (d) => 0.25 - (1.1 * (d - (WALL - 0.3))) / 7.3;
const LEG_GAP = 0.06;                       // metres between each leg and the wall

export function standee(st) {
  const q = at(st.s + AHEAD);
  const g = new THREE.Group();
  /* over the middle of the wall's top, square to the path: local +z faces back down the course at the oncoming runner,
     local +x points into the track */
  const dc = (PATH_OUT + LIP) / 2;
  g.position.set(q.x + q.ox * dc, 0, q.z + q.oz * dc);
  g.rotation.y = Math.atan2(-q.fx, -q.fz);

  /* the board, in avatar heights */
  const board = new THREE.Group(); g.add(board);
  /* the board's edges (sides and the slanted top) in solid brand blue. Its own front/back caps are never drawn
     (ExtrudeGeometry group 0), so the textured faces below are the only surfaces there: nothing to z-fight with */
  const body = new THREE.ExtrudeGeometry(silhouette(), { depth: D, bevelEnabled: false }); body.translate(0, 0, -D / 2);
  const noCaps = new THREE.MeshBasicMaterial({ visible: false });
  board.add(new THREE.Mesh(body, [noCaps, std(BRAND, { roughness: 0.6 })]));
  [[frontTex(), 1], [backTex(), -1]].forEach(([map, sd]) => {
    const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.75, emissive: "#FFFFFF", emissiveMap: map, emissiveIntensity: 0,
      side: sd > 0 ? THREE.FrontSide : THREE.BackSide, transparent: false, opacity: 1, depthWrite: true,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    nightFaces.push(mat);   // floodlit at night, like the banners
    const f = new THREE.Mesh(faceGeometry(sd < 0), mat); f.position.z = sd * (D / 2 + 0.003); board.add(f);
  });

  /* the legs, in metres: one on the track edge, one on the lawn just outside the wall; both up into the board */
  const metal = std("#2E3238", { roughness: 0.42, metalness: 0.55 });
  const legs = [PATH_OUT - LEG_GAP, LIP + LEG_GAP].map((d) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), metal);
    g.add(m);
    return { m, x: dc - d, ground: d < PATH_OUT ? 0.04 : lawnY(d) };   // local x: + into the track
  });
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const size = (av) => {
    board.scale.setScalar(av);
    const top = (BOTTOM + 0.15) * av;       // a little way up behind the board
    legs.forEach(({ m, x, ground }) => {
      m.scale.set(LEG * av, top - ground + 0.1, LEG * av * 0.8);
      m.position.set(x, (top + ground - 0.1) / 2, -(D / 2 + LEG * 0.4) * av);   // just behind the board
    });
  };
  size(AVATAR_FALLBACK_H);
  avatarHeight.then(size);
  scene.add(g);
  return {
    group: board,   // the CSS3D anchor follows the board (its place, turn and avatar scale)
    /* the data card + pill (HTML in 3D, src/ui/hud.js), in board units: in the board's plane, its left edge against the
       board's track-side edge, its top level with the board's top, 1.2 avatar heights wide. The pill's bottom stays
       above her head (1 avatar height, plus a little), so she never runs into or behind it */
    ui: { edge: W / 2, top: TOP, z: D / 2 + 0.01, width: 1.2, minBottom: 1.15 }
  };
}
