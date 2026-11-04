import * as THREE from "three";
import { scene } from "../scene/renderer.js";
import { tex } from "../scene/textures.js";
import { PI, TAU, std } from "../utils.js";

const denimTex = tex(128, 128, (x, w, h) => {
  x.fillStyle = "#6F8FB9"; x.fillRect(0, 0, w, h);
  for (let i = -h; i < w; i += 3) { x.strokeStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.05})`; x.lineWidth = 1; x.beginPath(); x.moveTo(i, h); x.lineTo(i + h, 0); x.stroke(); }
  for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(20,40,80,${Math.random() * 0.12})`; x.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
});
denimTex.repeat.set(3, 2);
const M = {
  skin: new THREE.MeshPhysicalMaterial({ color: "#EAB492", roughness: 0.5, sheen: 0.35, sheenColor: new THREE.Color("#FFD8C2"), sheenRoughness: 0.6 }),
  top: std("#1E1F25", { roughness: 0.8 }),
  shorts: std("#FFFFFF", { map: denimTex, roughness: 0.85 }),
  cuff: std("#A9C1DE", { roughness: 0.85 }),
  hair: new THREE.MeshPhysicalMaterial({ color: "#16110E", roughness: 0.4, sheen: 0.8, sheenColor: new THREE.Color("#5A4A3E"), sheenRoughness: 0.35 }),
  bandana: std("#2F5DE0", { roughness: 0.75 }),
  shoe: std("#24252B", { roughness: 0.5 }),
  sole: std("#EDEDED", { roughness: 0.6 }),
  accent: std("#3CC47C", { roughness: 0.5 }),
  sock: std("#1A1B20", { roughness: 0.9 }),
  dark: std("#15161C", { roughness: 0.4 }),
  white: std("#FFFFFF", { roughness: 0.3 }),
  brass: std("#B07A3A", { roughness: 0.35, metalness: 0.6 }),
  phone: std("#F3F1EC", { roughness: 0.35 }),
  phoneDark: std("#2A2D36", { roughness: 0.45 }),
  cushion: std("#3A3D47", { roughness: 0.9 })
};
const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
function sculpt(profile, mat, sx = 1, sz = 1, segs = 36) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segs);
  g.scale(sx, 1, sz); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = true; return m;
}
function limb(rTop, rBot, len, mat) { const g = new THREE.CylinderGeometry(rTop, rBot, len, 20, 1, true); g.translate(0, -len / 2, 0); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; }
const ring = (r, tube, mat, parent, y, flatten = 1) => { const t = mesh(new THREE.TorusGeometry(r, tube, 10, 36), mat, parent, 0, y, 0); t.rotation.x = PI / 2; t.scale.set(1, flatten, 1); return t; };

const runner = new THREE.Group();
const pelvis = new THREE.Group(); pelvis.position.y = 1.04; runner.add(pelvis);

/* denim shorts: hips, waistband, belt loops, button, fly */
pelvis.add(sculpt([[0, -0.19], [0.06, -0.188], [0.115, -0.17], [0.148, -0.12], [0.158, -0.06], [0.152, 0.0], [0.138, 0.05], [0.13, 0.085], [0, 0.09]], M.shorts, 1, 0.74));
ring(0.131, 0.016, M.shorts, pelvis, 0.075, 0.74);
for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3, loop = mesh(new THREE.BoxGeometry(0.012, 0.035, 0.008), M.cuff, pelvis, Math.sin(a) * 0.133, 0.075, Math.cos(a) * 0.133 * 0.74); loop.rotation.y = a; }
mesh(new THREE.SphereGeometry(0.009, 10, 8), M.brass, pelvis, 0, 0.076, 0.1);
const fly = mesh(new THREE.BoxGeometry(0.004, 0.09, 0.004), M.cuff, pelvis, 0.012, 0.01, 0.112); fly.rotation.x = -0.12;

/* legs */
const legs = [-1, 1].map((sd) => {
  const hip = new THREE.Group(); hip.position.set(sd * 0.08, -0.09, 0); pelvis.add(hip);
  hip.add(sculpt([[0, -0.45], [0.03, -0.447], [0.05, -0.435], [0.056, -0.41], [0.06, -0.36], [0.068, -0.27], [0.077, -0.16], [0.082, -0.08], [0.08, -0.02], [0.07, 0.02], [0.04, 0.04], [0, 0.045]], M.skin, 1, 0.92));
  hip.add(sculpt([[0, -0.13], [0.094, -0.128], [0.097, -0.1], [0.096, -0.05], [0.09, 0.0], [0.07, 0.04], [0, 0.05]], M.shorts, 1, 0.95));
  const cuff = mesh(new THREE.CylinderGeometry(0.1, 0.101, 0.042, 32, 1, true), M.cuff, hip, 0, -0.13, 0); cuff.scale.z = 0.95; cuff.material.side = THREE.DoubleSide;
  const cuffEdge = mesh(new THREE.TorusGeometry(0.1, 0.006, 8, 32), M.cuff, hip, 0, -0.151, 0); cuffEdge.rotation.x = PI / 2; cuffEdge.scale.set(1, 0.95, 1);
  const knee = new THREE.Group(); knee.position.y = -0.43; hip.add(knee);
  const cap = mesh(new THREE.SphereGeometry(0.05, 20, 14), M.skin, knee, 0, 0, 0.006); cap.scale.set(1, 1.1, 0.95);
  knee.add(sculpt([[0, -0.43], [0.022, -0.427], [0.031, -0.41], [0.033, -0.37], [0.04, -0.29], [0.05, -0.2], [0.056, -0.13], [0.057, -0.09], [0.053, -0.04], [0.05, 0], [0.04, 0.03], [0, 0.04]], M.skin, 0.94, 1));
  const calf = mesh(new THREE.SphereGeometry(0.045, 18, 14), M.skin, knee, 0, -0.125, -0.02); calf.scale.set(0.95, 1.9, 0.85);
  /* black crew socks */
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.038, 0.16, 24, 1, true), M.sock); sock.position.y = -0.35; sock.castShadow = true; knee.add(sock);
  const sockTop = mesh(new THREE.TorusGeometry(0.042, 0.006, 6, 24), M.sock, knee, 0, -0.272, 0); sockTop.rotation.x = PI / 2;
  const ankle = new THREE.Group(); ankle.position.y = -0.43; knee.add(ankle);
  /* black sneakers, white sole, green accents */
  const upper = mesh(new THREE.SphereGeometry(0.06, 24, 16), M.shoe, ankle, 0, -0.028, 0.05); upper.scale.set(0.8, 0.6, 1.75);
  const heel = mesh(new THREE.SphereGeometry(0.045, 18, 12), M.shoe, ankle, 0, -0.02, -0.035); heel.scale.set(0.95, 0.95, 0.9);
  const collar = mesh(new THREE.TorusGeometry(0.036, 0.009, 8, 20), M.shoe, ankle, 0, 0.012, -0.012); collar.rotation.x = PI / 2 - 0.25;
  const soleGeo = new THREE.CapsuleGeometry(0.052, 0.17, 6, 16); soleGeo.rotateX(PI / 2);
  const sole = mesh(soleGeo, M.sole, ankle, 0, -0.07, 0.05); sole.scale.set(1.02, 0.36, 0.94);
  const air = mesh(new THREE.CapsuleGeometry(0.012, 0.05, 4, 8), M.accent, ankle, sd * 0.05, -0.068, -0.02); air.rotation.x = PI / 2;
  [-1, 1].forEach((side) => { const st = mesh(new THREE.CapsuleGeometry(0.005, 0.06, 3, 6), M.accent, ankle, side * 0.046, -0.03, 0.05); st.rotation.x = PI / 2 - 0.3; });
  for (let l = 0; l < 3; l++) { const lace = mesh(new THREE.CapsuleGeometry(0.004, 0.035, 3, 6), M.phoneDark, ankle, 0, 0.0 - l * 0.006, 0.05 + l * 0.022); lace.rotation.z = PI / 2; }
  return { hip, knee, ankle };
});

/* torso: black long-sleeve mock-neck top */
const torso = new THREE.Group(); torso.position.y = 0.06; pelvis.add(torso);
torso.add(sculpt([[0, 0], [0.125, 0.002], [0.122, 0.05], [0.118, 0.1], [0.124, 0.16], [0.14, 0.23], [0.152, 0.29], [0.155, 0.34], [0.152, 0.39], [0.156, 0.43], [0.148, 0.47], [0.12, 0.5], [0.075, 0.52], [0, 0.525]], M.top, 1, 0.64, 44));
[-1, 1].forEach((sd) => { const b = mesh(new THREE.SphereGeometry(0.054, 22, 16), M.top, torso, sd * 0.055, 0.3, 0.052); b.scale.set(1, 0.85, 0.62); });
[-1, 1].forEach((sd) => { const d = mesh(new THREE.SphereGeometry(0.056, 22, 16), M.top, torso, sd * 0.166, 0.44, 0); d.scale.set(0.95, 1.05, 1); });
ring(0.124, 0.01, M.top, torso, 0.008, 0.64);                                  /* hem */
const bibTex = tex(256, 192, (x, w, h) => {
  x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, w, h); x.fillStyle = "#FF6B57"; x.fillRect(0, 0, w, 34);
  x.fillStyle = "#FFFFFF"; x.font = "800 20px 'Archivo', sans-serif"; x.textAlign = "center"; x.fillText("SEASIDE 10K", w / 2, 24);
  x.fillStyle = "#1C2230"; x.font = "88px 'Archivo Black', sans-serif"; x.fillText("2026", w / 2, 122);
  x.font = "800 24px 'Archivo', sans-serif"; x.fillText("PURVASHA", w / 2, 166);
  x.fillStyle = "#C9C4BC"; [[12, 46], [w - 12, 46], [12, h - 12], [w - 12, h - 12]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 5, 0, TAU); x.fill(); });
}, false);
const bibGeo = new THREE.CylinderGeometry(0.146, 0.142, 0.12, 24, 1, true, -0.6, 1.2); bibGeo.scale(1, 1, 0.68);
const bib = new THREE.Mesh(bibGeo, new THREE.MeshStandardMaterial({ map: bibTex, side: THREE.DoubleSide, roughness: 0.8 })); bib.position.y = 0.19; torso.add(bib);
const bibBack = bib.clone(); bibBack.rotation.y = PI; bibBack.position.y = 0.3; torso.add(bibBack);

/* neck with the mock-neck collar, headphones resting around it */
const neck = sculpt([[0, -0.02], [0.054, -0.015], [0.05, 0.04], [0.047, 0.08], [0, 0.09]], M.skin); neck.position.y = 0.5; torso.add(neck);
const collarNeck = mesh(new THREE.CylinderGeometry(0.058, 0.07, 0.07, 28, 1, true), M.top, torso, 0, 0.535, 0); collarNeck.material = M.top;
ring(0.058, 0.008, M.top, torso, 0.57);
{
  const hp = new THREE.Group(); hp.position.set(0, 0.535, -0.005); torso.add(hp);
  const band = mesh(new THREE.TorusGeometry(0.095, 0.011, 10, 36, PI), M.phoneDark, hp); band.rotation.x = -PI / 2 + 0.25;
  [-1, 1].forEach((sd) => {
    const cup = new THREE.Group(); cup.position.set(sd * 0.1, -0.02, 0.035); cup.rotation.set(-0.5, sd * 0.35, sd * 0.6); hp.add(cup);
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.044, 0.03, 28), M.phone); shell.rotation.z = PI / 2; shell.castShadow = true; cup.add(shell);
    const capOut = new THREE.Mesh(new THREE.SphereGeometry(0.044, 22, 10, 0, TAU, 0, PI / 2), M.phone); capOut.rotation.z = -sd * PI / 2; capOut.scale.y = 0.35; capOut.position.x = sd * 0.015; cup.add(capOut);
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.005, 8, 28), M.bandana); r.rotation.y = PI / 2; r.position.x = sd * 0.016; cup.add(r);
    const cush = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.012, 10, 28), M.cushion); cush.rotation.y = PI / 2; cush.position.x = -sd * 0.016; cup.add(cush);
  });
}

/* head — slightly larger, avatar proportions */
const headG = new THREE.Group(); headG.position.y = 0.585; headG.scale.setScalar(1.2); torso.add(headG);
const skull = mesh(new THREE.SphereGeometry(0.105, 36, 26), M.skin, headG, 0, 0.11, 0.0); skull.scale.set(0.9, 1.1, 1.0);
const jaw = mesh(new THREE.SphereGeometry(0.075, 28, 20), M.skin, headG, 0, 0.062, 0.028); jaw.scale.set(0.98, 0.92, 0.95);
const chin = mesh(new THREE.SphereGeometry(0.03, 16, 12), M.skin, headG, 0, 0.024, 0.066); chin.scale.set(1.2, 0.85, 0.9);
[-1, 1].forEach((sd) => {
  const ear = mesh(new THREE.SphereGeometry(0.02, 10, 8), M.skin, headG, sd * 0.094, 0.098, -0.004); ear.scale.set(0.5, 1, 0.8);
  const white = mesh(new THREE.SphereGeometry(0.02, 16, 12), M.white, headG, sd * 0.036, 0.118, 0.088); white.scale.set(1.25, 0.85, 0.45);
  const iris = mesh(new THREE.SphereGeometry(0.0125, 14, 10), std("#2B1A12", { roughness: 0.3 }), headG, sd * 0.035, 0.117, 0.095); iris.scale.set(1, 1.05, 0.6);
  mesh(new THREE.SphereGeometry(0.004, 6, 4), M.white, headG, sd * 0.035 + 0.005, 0.123, 0.101);
  const lid = mesh(new THREE.TorusGeometry(0.021, 0.0032, 6, 16, PI), M.dark, headG, sd * 0.036, 0.12, 0.093); lid.scale.set(1.15, 0.75, 1);
  const crease = mesh(new THREE.TorusGeometry(0.022, 0.0018, 4, 14, PI * 0.8), std("#B97E63"), headG, sd * 0.036, 0.128, 0.09); crease.rotation.z = PI * 0.1; crease.scale.set(1.1, 0.6, 1);
  const brow = mesh(new THREE.CapsuleGeometry(0.0055, 0.034, 4, 8), M.hair, headG, sd * 0.038, 0.15, 0.09); brow.rotation.z = PI / 2 + sd * 0.22;
  const browTail = mesh(new THREE.CapsuleGeometry(0.0045, 0.016, 3, 6), M.hair, headG, sd * 0.058, 0.146, 0.084); browTail.rotation.z = PI / 2 - sd * 0.5;
  const cheek = mesh(new THREE.SphereGeometry(0.016, 10, 8), std("#E8907A", { roughness: 0.6, transparent: true, opacity: 0.45 }), headG, sd * 0.054, 0.084, 0.078); cheek.scale.set(1.2, 0.7, 0.4);
});
const nose = mesh(new THREE.SphereGeometry(0.0125, 12, 10), M.skin, headG, 0, 0.092, 0.104); nose.scale.set(1.15, 1.05, 1);
[-1, 1].forEach((sd) => mesh(new THREE.SphereGeometry(0.004, 6, 4), std("#B97E63"), headG, sd * 0.008, 0.087, 0.108));
/* open smile with teeth */
const mouth = mesh(new THREE.SphereGeometry(0.02, 18, 12, 0, TAU, PI / 2, PI / 2), std("#6B2A2E", { roughness: 0.5 }), headG, 0, 0.068, 0.092); mouth.scale.set(1.45, 0.6, 0.5);
const teeth = mesh(new THREE.SphereGeometry(0.02, 16, 8, 0, TAU, PI / 2, PI / 2), M.white, headG, 0, 0.068, 0.095); teeth.scale.set(1.25, 0.32, 0.5);
const lower = mesh(new THREE.TorusGeometry(0.02, 0.0042, 8, 16, PI), std("#C2706B", { roughness: 0.5 }), headG, 0, 0.068, 0.095); lower.rotation.z = PI; lower.scale.set(1.4, 0.75, 1);
const upperLip = mesh(new THREE.CapsuleGeometry(0.0035, 0.04, 3, 8), std("#C2706B", { roughness: 0.5 }), headG, 0, 0.069, 0.1); upperLip.rotation.z = PI / 2;

/* hair: cap, crown, long side lengths and a long high ponytail */
const hairCap = mesh(new THREE.SphereGeometry(0.113, 36, 24, 0, TAU, 0, PI * 0.56), M.hair, headG, 0, 0.122, -0.006); hairCap.scale.set(0.96, 1.1, 1.05); hairCap.rotation.x = -0.56;
const crown = mesh(new THREE.SphereGeometry(0.104, 28, 20), M.hair, headG, 0, 0.12, -0.035); crown.scale.set(0.94, 1.02, 0.97);
const nape = mesh(new THREE.SphereGeometry(0.07, 20, 14), M.hair, headG, 0, 0.06, -0.06); nape.scale.set(1.08, 0.95, 0.8);
[-1, 1].forEach((sd) => { const lock = mesh(new THREE.SphereGeometry(0.03, 16, 12), M.hair, headG, sd * 0.086, 0.0, -0.04); lock.scale.set(0.75, 3.6, 0.9); lock.rotation.z = sd * 0.08; });
/* blue bandana tied in a bow on top */
const bandanaBand = mesh(new THREE.TorusGeometry(0.108, 0.016, 14, 44), M.bandana, headG, 0, 0.152, -0.012); bandanaBand.rotation.x = PI / 2 - 0.5; bandanaBand.scale.set(0.95, 1.08, 1.0);
{
  const knot = new THREE.Group(); knot.position.set(-0.025, 0.212, 0.03); knot.rotation.set(-0.45, 0, 0.25); headG.add(knot);
  mesh(new THREE.SphereGeometry(0.022, 14, 10), M.bandana, knot).scale.set(1.2, 0.9, 1);
  [-1, 1].forEach((sd) => {
    const ear = mesh(new THREE.ConeGeometry(0.032, 0.09, 12), M.bandana, knot, sd * 0.03, 0.035, 0); ear.rotation.z = -sd * 0.65; ear.scale.set(1, 1, 0.38);
    const tailEnd = mesh(new THREE.ConeGeometry(0.02, 0.06, 10), M.bandana, knot, sd * 0.022, -0.02, -0.03); tailEnd.rotation.set(-0.6, 0, sd * 2.4); tailEnd.scale.set(1, 1, 0.35);
  });
}
const tail = []; {
  let parent = new THREE.Group(); parent.position.set(0, 0.215, -0.085); headG.add(parent);
  const tie = mesh(new THREE.TorusGeometry(0.03, 0.012, 10, 20), M.dark, parent); tie.rotation.x = PI / 2 - 0.4;
  const radii = [0.04, 0.05, 0.054, 0.053, 0.05, 0.046, 0.041, 0.035, 0.028, 0.02, 0.011];
  radii.forEach((r, k) => {
    const seg = new THREE.Group(); if (k) seg.position.y = -0.062; parent.add(seg);
    const body = limb(r, radii[k + 1] || 0.005, 0.062, M.hair); body.scale.x = 0.84; seg.add(body);
    const joint = mesh(new THREE.SphereGeometry(r, 20, 14), M.hair, seg); joint.scale.x = 0.84;
    tail.push(seg); parent = seg;
  });
  [-1, 0, 1].forEach((k) => { const w = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.06, 8), M.hair); w.rotation.x = PI; w.position.set(k * 0.007, -0.068, k ? 0.005 : -0.004); w.rotation.z = k * 0.25; w.castShadow = true; parent.add(w); });
}

/* arms in long black sleeves, bare hands */
const arms = [-1, 1].map((sd) => {
  const sh = new THREE.Group(); sh.position.set(sd * 0.175, 0.44, 0); torso.add(sh);
  sh.add(sculpt([[0, -0.29], [0.028, -0.288], [0.037, -0.275], [0.039, -0.24], [0.044, -0.17], [0.048, -0.1], [0.05, -0.05], [0.051, 0], [0.038, 0.03], [0, 0.04]], M.top, 1, 0.95));
  const elbow = new THREE.Group(); elbow.position.y = -0.28; sh.add(elbow);
  mesh(new THREE.SphereGeometry(0.037, 16, 12), M.top, elbow);
  elbow.add(sculpt([[0, -0.245], [0.03, -0.243], [0.032, -0.235], [0.031, -0.2], [0.036, -0.13], [0.041, -0.07], [0.04, -0.02], [0.034, 0.015], [0, 0.03]], M.top, 1, 0.88));
  const wrist = new THREE.Group(); wrist.position.y = -0.25; elbow.add(wrist);
  const wristSkin = mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.03, 16), M.skin, wrist, 0, -0.005, 0);
  const palm = mesh(new THREE.SphereGeometry(0.036, 18, 14), M.skin, wrist, 0, -0.038, 0.004); palm.scale.set(0.78, 1.05, 0.72);
  const fingers = mesh(new THREE.CapsuleGeometry(0.017, 0.034, 4, 10), M.skin, wrist, 0, -0.06, 0.02); fingers.rotation.z = PI / 2;
  const thumb = mesh(new THREE.CapsuleGeometry(0.011, 0.03, 4, 8), M.skin, wrist, -sd * 0.02, -0.035, 0.026); thumb.rotation.z = sd * 0.6;
  if (sd < 0) {
    const strap = mesh(new THREE.TorusGeometry(0.033, 0.009, 8, 20), M.phoneDark, wrist, 0, 0.018, 0); strap.rotation.x = PI / 2; strap.scale.set(1, 0.85, 1);
    const face = mesh(new THREE.BoxGeometry(0.022, 0.028, 0.012), M.dark, wrist, -0.035, 0.018, 0); face.rotation.y = PI / 2;
    mesh(new THREE.PlaneGeometry(0.018, 0.022), new THREE.MeshBasicMaterial({ color: "#5CE1E6" }), wrist, -0.0415, 0.018, 0).rotation.y = -PI / 2;
  }
  return { sh, elbow, wrist };
});
runner.scale.setScalar(0.88);
scene.add(runner);

/* procedural run cycle for the hand-built runner */
let waveT = 0;
export function poseFallback(dt, t, amp, p, waving) {
  legs.forEach((Lg, i) => {
    const ph = p + i * PI;
    Lg.hip.rotation.x = amp * (-0.12 - 0.72 * Math.sin(ph));
    Lg.knee.rotation.x = 0.06 + amp * 1.45 * Math.pow(Math.max(0, Math.cos(ph + 0.6)), 1.4);
    Lg.ankle.rotation.x = amp * (0.35 * Math.sin(ph) - 0.05);
  });
  arms.forEach((A, i) => {
    const ph = p + i * PI;
    A.sh.rotation.x = amp * 0.75 * Math.sin(ph);
    A.sh.rotation.z = (i ? 1 : -1) * (0.1 + 0.06 * amp);
    A.elbow.rotation.x = -0.25 - amp * (1.25 + 0.2 * Math.sin(ph + 0.4));
    A.wrist.rotation.x = 0;
  });
  const breathe = Math.sin(t * 2.2) * 0.008 * (1 - amp);
  pelvis.position.y = 1.04 - amp * 0.03 + amp * 0.045 * Math.abs(Math.cos(p)) + breathe;
  pelvis.rotation.y = -0.08 * amp * Math.sin(p);
  torso.rotation.x = 0.13 * amp; torso.rotation.y = 0.16 * amp * Math.sin(p);
  headG.rotation.x = -0.1 * amp; headG.rotation.y = -0.12 * amp * Math.sin(p);
  /* ponytail swings with each stride */
  tail.forEach((seg, k) => {
    seg.rotation.x = (k ? 0.01 : 0.3) + amp * ((k ? -0.018 : 0.3) + (k ? 0.07 : 0.12) * Math.sin(2 * p - k * 0.6)) + (1 - amp) * 0.03 * Math.sin(t * 1.6 - k);
    seg.rotation.z = (k ? 0.06 : 0.14) * amp * Math.sin(p - k * 0.5);
  });
  /* wave hello when idle and facing the camera */
  if (waving) {
    waveT += dt; const A = arms[1];
    A.sh.rotation.z = 2.55 + 0.22 * Math.sin(waveT * 9); A.sh.rotation.x = 0; A.elbow.rotation.x = -0.15;
  } else waveT = 0;
  return waveT;
}

export { runner, pelvis, bibTex };
