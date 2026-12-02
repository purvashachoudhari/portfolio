import { esc } from "./html.js";

/* The About slides' own content, drawn the same way by the laptop iPad carousel (carousel.js) and the phones' full-bleed
   carousel (aboutStrip.js). Styles: .cc-bento / .cc-plates / .cc-ph in src/styles/page.css. */

export const img = (src, alt) => { const i = document.createElement("img"); i.src = src; i.alt = alt; i.draggable = false; i.decoding = "async"; return i; };

/* a placeholder: light blue, a dashed brand-blue border inside, the label in the middle */
export const placeholder = (s) => { const el = document.createElement("div"); el.className = "cc-ph"; el.innerHTML = `<span class="cc-ph-label">${esc(s.label || "")}</span>`; return el; };

/* the Achievements bento (Figma 3110:12617): one tile per achievement, a caps label top left, the event bottom left and
   a medal top right (Fluent Emoji 3D, decorative). Sized in container units, so the same markup is the live slide and
   the static side-card poster. Static: no entrance animation. portrait: the phones' 2-column version (Figma 3119:12384);
   medals: false leaves the medals out (the phones' awards slide) */
const TIERS = [["winner", "Winner", "1st"], ["runnerUp", "Runner-up", "2nd"], ["mention", "Honorable mention", "3rd"]];
export const bento = (s, portrait = false, medals = true) => {
  const el = document.createElement("ul");
  el.className = `cc-bento${portrait ? " cc-bento--portrait" : ""}`; el.setAttribute("aria-label", "Hackathon results");
  el.innerHTML = TIERS.map(([key, label, medal]) => (s.items[key] || []).map((name) =>
    `<li class="cc-tile cc-tile--${key}"><span class="cc-tile-label">${esc(label)}</span>` +
    `<span class="cc-tile-name">${esc(name)}</span>` +
    (medals ? `<img class="cc-medal" src="/assets/icons/medals/${medal}-place.png" alt="" draggable="false" decoding="async">` : "") + `</li>`).join("")).join("");
  return el;
};

/* the food & plating rows (Figma 3122:12404): three rows filling the box (8 px padding and gaps, in container units, so
   it scales onto the side cards and phones), each a third of the height. Tiles are as tall as their row and 1.2–1.5× as
   wide (TILE_W, cycled with a different offset per row), the photo cropped to fill them. Each row's tiles are written
   twice, so sliding the track by half its width loops seamlessly; page.css runs that only in the live slide (.is-live),
   pauses it on hover and leaves the rows still with reduced motion or on a card */
const TILE_W = [1.3, 1.45, 1.2, 1.38, 1.25, 1.5, 1.32];
export const plates = (s, live, portrait = false) => {
  const el = document.createElement("div");
  el.className = `cc-plates${portrait ? " cc-plates--portrait" : ""}`;
  if (live) { el.setAttribute("role", "img"); el.setAttribute("aria-label", s.label || s.title); } else el.setAttribute("aria-hidden", "true");
  s.rows.forEach((r, ri) => {
    const row = document.createElement("div"), track = document.createElement("div");
    row.className = "cc-prow"; track.className = `cc-ptrack cc-ptrack--${r.dir === "right" ? "right" : "left"}`;
    track.style.setProperty("--dur", `${r.dur || 45}s`);
    for (let copy = 0; copy < 2; copy++) r.photos.forEach((src, j) => {
      const t = document.createElement("div");
      t.className = "cc-ptile"; t.style.setProperty("--ar", TILE_W[(j + ri * 2) % TILE_W.length]);
      t.append(img(src, "")); track.append(t);
    });
    row.append(track); el.append(row);
  });
  return el;
};
