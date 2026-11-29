import { esc } from "../html.js";
import { fig, whyNote } from "./parts.js";

/* phone screens in a row (the phone frames are part of the images), each with a title and an optional line under it */
export const phones = (screens) => `<ul class="cs-phones">${screens.map((s) =>
  `<li>${fig(s.image)}<p class="cs-phone-title">${esc(s.title)}</p>${s.text ? `<p class="cs-phone-text">${esc(s.text)}</p>` : ""}</li>`).join("")}</ul>`;

/* a colour palette: key colours (swatch, name, hex, role), a neutral bar, and a gradient strip. The hex values are the
   documented product's colours (content), so they come from the case file and are set as --sw / --g1 / --g2 */
const swatches = (p) => `<div class="cs-palette">
    <ul class="cs-palette-key">${p.key.map((c) =>
      `<li><span class="cs-palette-dot" style="--sw:${esc(c.hex)}" aria-hidden="true"></span><p class="cs-palette-name">${esc(c.name)}</p>` +
      `<p class="cs-palette-hex">${esc(c.hex)}</p><p class="cs-palette-role">${esc(c.role)}</p></li>`).join("")}</ul>
    <p class="cs-palette-label">${esc(p.neutralsLabel)}</p>
    <ul class="cs-palette-neutrals">${p.neutrals.map((n) =>
      `<li class="${n.dark ? "is-dark" : ""}" style="--sw:${esc(n.hex)}">${esc(n.hex)}</li>`).join("")}</ul>
    <div class="cs-palette-gradient" role="img" aria-label="${esc(p.gradient.label)}" style="--g1:${esc(p.gradient.from)};--g2:${esc(p.gradient.to)}"></div>
  </div>`;

/* a tab panel's content, by kind (each tab's own why note follows it) */
const PANELS = {
  phones: (p) => phones(p.screens),
  swatches
};
export const renderPanel = (L) => (p) => `${PANELS[p.kind](p)}${whyNote(p.why, L)}`;
