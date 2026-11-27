import * as THREE from "three";
import { scene, renderer } from "../renderer.js";
import { textTex } from "../textures.js";
import { at, WALL, PATH_OUT } from "../course.js";
import { std, PI } from "../../utils.js";
import { nightFaces } from "./gantries.js";
import { avatarHeight, AVATAR_FALLBACK_H } from "../../runner/avatar.js";

/* A CHECKPOINT STANDEE (Figma "Work Standee — design", used for every station): a slim sign on two thin legs, an
   inverted U straddling the low seawall on the runner's left: one leg on the track edge, one on the lawn outside the
   wall, a clear gap over the wall between them. Just ahead of its checkpoint, its face square to the path (facing the
   runner and the camera head on, parallel to her back), upright. Its big vertical word is the station's label.
   Its data card and button (rows, cta) are HTML beside it, made in src/ui/hud.js.
   The board is built in AVATAR HEIGHTS (1 unit = the runner's height, measured from runner.glb once it loads) and
   scaled by it; the legs are in metres, since they have to land on the real wall and track.

   ONE SIZE FOR ALL, IN FIGMA'S PROPORTIONS: every face is Figma's 360 × 1150 design px (1 : 3.2, the top slanting down
   150 px toward the outer side), drawn HEIGHT avatar heights tall. The longest label (PLAYGROUND), measured in Archivo
   Black once the font has loaded, sets the one label size: it spans LABEL_SPAN of the face's height, bottom-aligned
   PAD_B px above the bottom edge (Figma: 28 px), its centre line LABEL_X px in from the right edge. Every label uses
   that size (fitAll). Plain faces: white front, brand-blue back. */
const BOTTOM = 1.0;                         // board bottom edge above the track (avatar heights); the wall is ~0.47
const DW = 360, DH = 1150;                  // the face in design px (Figma "Work Standee — design", Front face)
const HEIGHT = 2.8;                         // the board's height (track side), avatar heights
const PX = DH / HEIGHT;                     // design px per avatar height
const W = DW / PX, D = 0.06, LEG = 0.05;    // board width (≈ 0.88) and depth, leg width (avatar heights)
const TOP = BOTTOM + HEIGHT;                // board top edge (track side) above the track (avatar heights)
const DROP = 150 / PX;                      // the slanted top drops 150 design px, from the track side down to the outer side
const FONT = 150;                           // the size the labels are measured at (design px); the drawn size is size.font
const LABEL_SPAN = 0.85;                    // PLAYGROUND's length, as a share of the face's height
const PAD_B = 28;                           // design px from the board's bottom edge to the label's start (Figma)
const LABEL_X = 111.5;                      // design px from the face's right edge to the label's centre line (Figma)
const BACK_FONT = 56;                       // the small name on the back (Figma), shrunk for all if the longest won't fit
const AHEAD = 1.5;                          // metres past the checkpoint, along the run
const BRAND = "#1F5A8E";

/* the shared size: label font (design px, until the font has loaded and been measured), face height (design px, track
   side), board top (avatar heights above the track) */
const size = { font: 130, back: BACK_FONT, dh: DH, top: TOP };
const all = [];   // every standee, in course order

/* the silhouette (Figma's mask path, M0 150 L360 0 V… H0 Z, at the board's size): local +x is the track side, where the
   top is high */
function silhouette() {
  const s = new THREE.Shape();
  s.moveTo(-W / 2, BOTTOM); s.lineTo(W / 2, BOTTOM); s.lineTo(W / 2, size.top); s.lineTo(-W / 2, size.top - DROP); s.closePath();
  return s;
}
/* a flat face in the silhouette's outline, UVs spanning the full board rectangle (mirrored for the back) */
function faceGeometry(mirror) {
  const g = new THREE.ShapeGeometry(silhouette()), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + W / 2) / W; uv.setXY(i, mirror ? 1 - u : u, (p.getY(i) - BOTTOM) / (size.top - BOTTOM)); }
  return g;
}

const fontReady = document.fonts ? document.fonts.load("150px 'Archivo Black'").catch(() => {}) : Promise.resolve();

const setFont = (x, px) => { x.font = `${px}px 'Archivo Black', sans-serif`; if ("letterSpacing" in x) x.letterSpacing = `${(-3 * px) / 150}px`; };
const measurer = document.createElement("canvas").getContext("2d");
/* how long a word is in Archivo Black, per px of font size (the letter spacing scales with it) */
const lengthPerPx = (word) => { setFont(measurer, FONT); return measurer.measureText(word).width / FONT; };

/* one canvas texture per face, drawn at 2× the design px; redrawn once the display font is in. Mipmapped, trilinear and
   at the GPU's full anisotropy, so the type stays crisp at a distance */
function faceTexture(draw) {
  const dh = size.dh;
  const paint = (x) => { x.setTransform(2, 0, 0, 2, 0, 0); draw(x, dh); };
  const t = textTex(DW * 2, dh * 2, paint);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  fontReady.then(() => { paint(t.image.getContext("2d")); t.needsUpdate = true; });
  return t;
}
/* front: plain white, the station name big and vertical bottom right, reading bottom to top, at the shared size.
   Nothing else. (Figma: its rotated box centred 111.5 px in from the right edge, starting 28 px above the bottom) */
const frontTex = (word) => faceTexture((x, dh) => {
  x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, DW, dh);
  x.save();
  x.translate(DW - LABEL_X, dh - PAD_B); x.rotate(-PI / 2);
  setFont(x, size.font);
  x.fillStyle = BRAND; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(word, 0, 0);
  x.restore();
});
/* back: plain brand blue, the name small and white bottom left (Figma: 30 px in, 90 px up) */
const backTex = (word) => faceTexture((x, dh) => {
  x.fillStyle = BRAND; x.fillRect(0, 0, DW, dh);
  setFont(x, size.back);
  x.fillStyle = "#FFFFFF"; x.textAlign = "left"; x.textBaseline = "top";
  x.fillText(word, 30, dh - 90);
});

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
     (ExtrudeGeometry group 0), so the textured faces are the only surfaces there: nothing to z-fight with */
  const noCaps = new THREE.MeshBasicMaterial({ visible: false });
  const body = new THREE.Mesh(undefined, [noCaps, std(BRAND, { roughness: 0.6 })]); board.add(body);
  const word = st.label.toUpperCase();
  const faces = [1, -1].map((sd) => {
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.75, emissive: "#FFFFFF", emissiveIntensity: 0,
      side: sd > 0 ? THREE.FrontSide : THREE.BackSide, transparent: false, opacity: 1, depthWrite: true,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    nightFaces.push(mat);   // floodlit at night, like the banners
    const f = new THREE.Mesh(undefined, mat); f.position.z = sd * (D / 2 + 0.003); board.add(f);
    return { f, mat, front: sd > 0 };
  });

  /* the legs, in metres: one on the track edge, one on the lawn just outside the wall; both up into the board */
  const metal = std("#2E3238", { roughness: 0.42, metalness: 0.55 });
  const legs = [PATH_OUT - LEG_GAP, LIP + LEG_GAP].map((d) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), metal);
    g.add(m);
    return { m, x: dc - d, ground: d < PATH_OUT ? 0.04 : lawnY(d) };   // local x: + into the track
  });

  /* the data card + pill (HTML in 3D, src/ui/hud.js), in board units: in the board's plane, its left edge against the
     board's track-side edge, its top level with the board's top, 1.68 avatar heights wide (560 CSS px; 1.4× the old 1.2,
     to go with the taller board). The pill's bottom stays
     above her head (1 avatar height, plus a little), so she never runs into or behind it. hud.js lays it out again
     whenever v changes (the shared size changed) */
  const ui = { edge: W / 2, top: size.top, z: D / 2 + 0.01, width: 1.68, minBottom: 1.15, v: 0 };

  const s = { g, board, body, faces, legs, word, ui, av: AVATAR_FALLBACK_H };
  all.push(s);
  build(s);
  scale(s, AVATAR_FALLBACK_H);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(g);
  if (all.length === 1) {   // once, after all the stations are made
    queueMicrotask(fitAll);
    fontReady.then(fitAll);
    avatarHeight.then((av) => all.forEach((x) => scale(x, av)));
  }
  return { group: board, ui };   // the CSS3D anchor follows the board (its place, turn and avatar scale)
}

/* (re)build a board at the shared size: its outline, both faces and their textures */
function build(s) {
  s.body.geometry.dispose();
  s.body.geometry = new THREE.ExtrudeGeometry(silhouette(), { depth: D, bevelEnabled: false }).translate(0, 0, -D / 2);
  for (const f of s.faces) {
    f.f.geometry.dispose(); f.f.geometry = faceGeometry(!f.front);
    f.mat.map?.dispose();
    f.mat.map = f.mat.emissiveMap = f.front ? frontTex(s.word) : backTex(s.word);
    f.mat.needsUpdate = true;
  }
  s.ui.top = size.top; s.ui.v++;
}
function scale(s, av) {
  s.av = av;
  s.board.scale.setScalar(av);
  const top = (BOTTOM + 0.15) * av;         // a little way up behind the board
  s.legs.forEach(({ m, x, ground }) => {
    m.scale.set(LEG * av, top - ground + 0.1, LEG * av * 0.8);
    m.position.set(x, (top + ground - 0.1) / 2, -(D / 2 + LEG * 0.4) * av);   // just behind the board
  });
}

/* the shared label size: the longest label (PLAYGROUND) spans LABEL_SPAN of the face's height (it then ends ~140 design px
   below the top edge, well clear of the slant over it, ~75 px). Every label uses it */
function fitAll() {
  if (!all.length) return;
  const per = Math.max(...all.map((s) => lengthPerPx(s.word)));   // the longest label, per px of font size
  const font = Math.floor((LABEL_SPAN * DH) / per);
  const back = Math.min(BACK_FONT, Math.floor((DW - 60) / per));   // the small name on the back fits the board's width
  if (font === size.font && back === size.back) return;
  Object.assign(size, { font, back });
  all.forEach(build);
}
