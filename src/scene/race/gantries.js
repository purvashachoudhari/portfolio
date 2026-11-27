import * as THREE from "three";
import { scene } from "../renderer.js";
import { textTex } from "../textures.js";
import { yawOut, arcStrip, PATH_IN, PATH_OUT, PATH_MID } from "../course.js";
import { std, PI } from "../../utils.js";

const H = 3.6;                                        // post height (low, gate-like)
const metal = std("#2E3238", { roughness: 0.42, metalness: 0.55 });
const faces = [];
/* every face that is floodlit at night (the standee adds its own) */
export const nightFaces = faces;
const checker = textTex(256, 32, (x) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? "#FFFFFF" : "#1C2230"; x.fillRect(i * 8, j * 8, 8, 8); } });

/* white banner, thick border in the section colour, big bold label */
function bannerTex(st, w, h) {
  const label = st.label.toUpperCase();
  const draw = (x) => {
    x.fillStyle = st.color; x.fillRect(0, 0, w, h);
    x.fillStyle = "#FFFFFF"; x.fillRect(30, 30, w - 60, h - 60);
    let size = Math.round(h * 0.56);
    x.font = `${size}px 'Archivo Black', sans-serif`;
    while (x.measureText(label).width > w - 160 && size > 40) { size -= 6; x.font = `${size}px 'Archivo Black', sans-serif`; }
    x.fillStyle = "#1C2230"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(label, w / 2, h / 2 + size * 0.06);
  };
  const t = textTex(w, h, draw);
  /* redraw once the display font has loaded */
  document.fonts?.load("100px 'Archivo Black'").then(() => { draw(t.image.getContext("2d")); t.needsUpdate = true; }).catch(() => {});
  return t;
}

/* a low checkpoint gate: two slim posts with round caps standing on the path, 0.3 m in from each edge, the banner between them */
export function gantry(st, q, s) {
  const g = new THREE.Group(), half = (PATH_OUT - PATH_IN) / 2 - 0.3;
  [-1, 1].forEach((sd) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, H, 12), metal); pole.position.set(sd * half, H / 2, 0); g.add(pole);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.4), metal); foot.position.set(sd * half, 0.07, 0); g.add(foot);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), metal); knob.position.set(sd * half, H + 0.12, 0); g.add(knob);
  });

  /* banner 0.9 m tall, as wide as the posts allow, bottom 2.5 m up, hung square to the path from a slim top rail */
  const bw = half * 2 - 0.5, bh = 0.9, by = 2.5 + bh / 2;
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, half * 2, 8), metal); rail.rotation.z = PI / 2; rail.position.y = by + bh / 2 + 0.06; g.add(rail);
  const map = bannerTex(st, 2048, Math.round((2048 * bh) / bw));
  const panel = new THREE.Group(); panel.position.y = by; g.add(panel);
  panel.add(new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.06), std("#F4F2EE")));
  /* a face on each side so it reads in either running direction */
  [1, -1].forEach((sd) => {
    const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.75, emissive: "#FFFFFF", emissiveMap: map, emissiveIntensity: 0 }); faces.push(mat);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), mat);
    f.position.set(0, 0, sd * 0.035); if (sd < 0) f.rotation.y = PI; panel.add(f);
  });
  g.traverse((o) => (o.castShadow = true));
  /* local +x runs across the promenade (outward), local +z faces the oncoming runner */
  g.position.set(q.x + q.ox * PATH_MID, 0, q.z + q.oz * PATH_MID); g.rotation.y = yawOut(q);
  scene.add(g);
  /* checkered strip on the path under the gate */
  arcStrip(PATH_IN, PATH_OUT, 0.065, s - 0.5, s + 0.5, new THREE.MeshStandardMaterial({ map: checker, roughness: 0.8 }), 0.25);
  return { group: g, bannerBottom: by - bh / 2 };
}

/* banners are floodlit on the night run */
export function setGantriesNight(isNight) { faces.forEach((m) => (m.emissiveIntensity = isNight ? 0.55 : 0)); }

