import * as THREE from "three";
import { tex } from "../textures.js";
import { arcStrip, L, RC, WALL, PATH_IN, PATH_OUT, BLUE_LINE } from "../course.js";
import { std } from "../../utils.js";

/* reddish-pink terracotta paving, like the Marine Drive promenade */
const terracotta = tex(128, 128, (x, w, h) => {
  x.fillStyle = "#B8604C"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const k = Math.random() * 18 - 9; x.fillStyle = `rgb(${190 + k},${104 + k},${86 + k})`; x.fillRect(i * 32 + 1, j * 32 + 1, 30, 30);
  }
  for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(90,40,30,${Math.random() * 0.15})`; x.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
  x.strokeStyle = "rgba(110,55,45,.45)"; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, h); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); }
});
terracotta.repeat.set(1 / 1.5, 3);                 // ~0.37 m tiles

/* ---------- the loop path ---------- */
arcStrip(-RC, WALL, -0.03, 0, L, std("#9C8F7C"), 2);                                              // ground under everything
arcStrip(PATH_IN, PATH_OUT, 0.04, 0, L, std("#FFFFFF", { map: terracotta, roughness: 0.9 }));       // the path
arcStrip(BLUE_LINE - 0.09, BLUE_LINE + 0.09, 0.05, 0, L, std("#2F8FF0", { roughness: 0.8 }), 0.5); // blue race line
arcStrip(PATH_IN - 0.15, PATH_IN, 0.06, 0, L, std("#D9CDBA", { roughness: 0.9 }), 0.5);            // inner edging stone
