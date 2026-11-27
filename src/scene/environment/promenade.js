import * as THREE from "three";
import { renderer } from "../renderer.js";
import { tex } from "../textures.js";
import { arcStrip, L, RC, PATH_IN, PATH_OUT } from "../course.js";
import { std } from "../../utils.js";

/* THE TRACK — an athletics track: terracotta rubber with a fine granular speckle, three lanes divided by white lines,
   and a white line along both edges. Light, warm terracotta, so the runner (in black) stands out. The runner keeps to
   the middle lane's centre (course.js LANE = 0). */

/* the rubber: one metre square of it, tileable (every blob and grain that crosses an edge is drawn again on the far
   side, so the repeat shows no seam). Soft patches and thousands of fine grains, all within ±6% of the base.
   The base, #B25B46, is what reads as #C8674C on screen in daylight: the low sun plus the sky light, through ACES
   tone mapping at exposure 1.05 (renderer.js, sky.js), lift an albedo of #C8674C to about #D97B58 */
const PX = 256;                                   // texels per metre
const BASE = [0xB2, 0x5B, 0x46];
const shade = (k, a) => `rgba(${BASE.map((c) => Math.round(Math.min(255, c * k))).join(",")},${a})`;   // the base, k× as bright
const rubber = tex(PX, PX, (x, w, h) => {
  x.fillStyle = shade(1, 1); x.fillRect(0, 0, w, h);
  const wrap = (cx, cy, r, draw) => {             // draw at (cx, cy) and again wherever it crosses an edge
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      const px = cx + ox, py = cy + oy;
      if (px + r < 0 || px - r > w || py + r < 0 || py - r > h) continue;
      draw(px, py);
    }
  };
  for (let i = 0; i < 26; i++) {                  // slight variation in the red: at most ~±3% at a patch's centre
    const cx = Math.random() * w, cy = Math.random() * h, r = 30 + Math.random() * 60, k = Math.random() < 0.5 ? 1.06 : 0.94;
    wrap(cx, cy, r, (px, py) => {
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, shade(k, 0.5)); g.addColorStop(1, shade(k, 0));
      x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r);
    });
  }
  /* the rubber granules: darker and lighter grains, each at most 6% off the base */
  for (const [k, n] of [[0.94, 9000], [1.06, 8000]]) for (let i = 0; i < n; i++) {
    const cx = Math.random() * w, cy = Math.random() * h, s = 0.8 + Math.random() * 1.2;
    x.fillStyle = shade(k, (0.5 + Math.random() * 0.5).toFixed(3));
    wrap(cx, cy, s, (px, py) => x.fillRect(px, py, s, s));
  }
});
/* the path's UVs: u = metres along the centreline, v = 0…1 across its width: one tile per metre both ways */
rubber.repeat.set(1, PATH_OUT - PATH_IN);
rubber.anisotropy = renderer.capabilities.getMaxAnisotropy();
rubber.generateMipmaps = true; rubber.minFilter = THREE.LinearMipmapLinearFilter; rubber.magFilter = THREE.LinearFilter;

/* ---------- the loop path ---------- */
arcStrip(-RC, PATH_OUT, -0.03, 0, L, std("#9C8F7C"), 2);                                                  // ground under everything (the outer lawn covers the rest)
arcStrip(PATH_IN, PATH_OUT, 0.04, 0, L, std("#FFFFFF", { map: rubber, roughness: 0.95, metalness: 0 }));   // the track
arcStrip(PATH_IN - 0.15, PATH_IN, 0.06, 0, L, std("#D9CDBA", { roughness: 0.9 }), 0.5);                  // inner edging stone

/* ---------- markings: thin strips that follow the loop, a hair above the rubber, pulled forward in depth too ---------- */
const paint = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const Y = 0.043;                                  // the rubber is at 0.04
/* lane lines: 5 cm wide; one along each edge (just inside it) and two dividing the path into three equal lanes */
const LINE = 0.05, LANE_W = (PATH_OUT - PATH_IN) / 3;
const white = paint("#F5F5F2");
for (const d of [PATH_IN + LINE / 2, PATH_IN + LANE_W, PATH_OUT - LANE_W, PATH_OUT - LINE / 2]) {
  arcStrip(d - LINE / 2, d + LINE / 2, Y, 0, L, white, 0.5);
}
