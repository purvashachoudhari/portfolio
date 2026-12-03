import { esc } from "../../html.js";
import { arrivalRow } from "./arrivalRow.js";
import { chip } from "./chip.js";
import "./insightCards.css";
import "./explorationRow.css";

/* ExplorationRow: the directions explored before the final design, in an action block (blocks.js), between its
   subheading and its screen recording (Figma 3133:12546). The row's title, then one card per option in an ArrivalRow
   (arrivalRow.js: equal widths and heights; no arrival, so no pin; swipes sideways under 900 px, like the research cards).
   Each card is the insight card (insightCards.css .ic-card) with its wireframe, a Chip (Kept: solid accent; Dropped: the
   usual shade, its wireframe faded), the option's name and why. Not interactive.
   row: { title, options: [{ img, name, why, kept }] }; L: the case's labels (kept, dropped) */
export const explorationRow = (row, L) => `<div class="ex">${arrivalRow({
  head: `<h4 class="ex-title">${esc(row.title)}</h4>`,
  narrow: "swipe",
  cards: row.options.map((o) => `<div class="ic-card ex-card${o.kept ? "" : " ex-card--dropped"}">
    <img class="ex-wire" src="${esc(o.img)}" alt="Wireframe: ${esc(o.name)}" width="960" height="640" loading="lazy" decoding="async">
    ${o.kept ? chip(L.kept, "solid") : chip(L.dropped)}
    <h5 class="ex-name">${esc(o.name)}</h5>
    <p class="ic-text ex-why">${esc(o.why)}</p>
  </div>`)
})}</div>`;
