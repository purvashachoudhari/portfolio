import { esc } from "../html.js";
import { fig, slot, whyNote } from "./parts.js";

/* phone screens in a row (the phone frames are part of the images), each with a title and an optional line under it */
export const phones = (screens) => `<ul class="cs-phones">${screens.map((s) =>
  `<li>${fig(s.image)}<p class="cs-phone-title">${esc(s.title)}</p>${s.text ? `<p class="cs-phone-text">${esc(s.text)}</p>` : ""}</li>`).join("")}</ul>`;

/* The design-system panels (Figma "Dining · Design system tabs", 3182:13907) share one box, .cs-ds: 440 px tall on
   desktop, so switching tabs never moves the page. The documented product's own values (hex colours, Poppins sizes,
   icon files) are content: they come from the case file. */
const group = (label, inner, mod = "") => `<div class="cs-ds-group${mod ? ` cs-ds-group--${mod}` : ""}"><p class="cs-ds-label">${esc(label)}</p>${inner}</div>`;

/* Colour: the key colours as swatch cards (colour block with its hex, then name and role), the neutral ramp, the
   header gradient. dark: white hex text on the colour */
const swatches = (p) => `<div class="cs-ds cs-ds--colour">
    ${group(p.keyLabel, `<ul class="cs-swatches">${p.key.map((c) =>
      `<li class="cs-swatch"><span class="cs-swatch-block${c.dark ? " is-dark" : ""}" style="--sw:${esc(c.hex)}">${esc(c.hex)}</span>` +
      `<span class="cs-swatch-meta"><span class="cs-swatch-name">${esc(c.name)}</span><span class="cs-swatch-role">${esc(c.role)}</span></span></li>`).join("")}</ul>`)}
    ${group(p.neutralsLabel, `<ul class="cs-ramp">${p.neutrals.map((n) =>
      `<li class="${n.dark ? "is-dark" : ""}" style="--sw:${esc(n.hex)}">${esc(n.hex)}</li>`).join("")}</ul>`)}
    ${group(p.gradientLabel, `<div class="cs-gradient" role="img" aria-label="${esc(p.gradient.label)}" style="--g1:${esc(p.gradient.from)};--g2:${esc(p.gradient.to)}"></div>`)}
  </div>`;

/* Type: the typeface card (Aa in the product's font, its name and weights), then the scale as a table: style, a sample
   in that weight and size, and the spec */
const type = (p) => `<div class="cs-ds cs-ds--type">
    <div class="cs-typeface"><div><p class="cs-ds-label">${esc(p.face.label)}</p><p class="cs-typeface-sample" aria-hidden="true">${esc(p.face.sample)}</p></div>
      <div><p class="cs-typeface-name">${esc(p.face.name)}</p><p class="cs-typeface-weights">${esc(p.face.weights)}</p></div></div>
    <table class="cs-scale"><thead><tr>${p.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${p.rows.map((r) => `<tr><th scope="row">${esc(r.style)}</th>` +
        `<td class="cs-scale-sample" style="--w:${+r.weight};--fs:${+r.size}px">${esc(r.sample)}</td><td>${esc(r.spec)}</td></tr>`).join("")}</tbody></table>
  </div>`;

/* Icons: the spec line, a tile per icon (the glyph on a tint square, its name), then the states: the nav bar with the
   active tab in a black pill */
const icon = (i) => `<img src="${esc(i.image)}" alt="" width="24" height="24">`;
const icons = (p) => `<div class="cs-ds cs-ds--icons">
    ${group(p.label, `<p class="cs-ds-text">${esc(p.text)}</p><ul class="cs-icons">${p.icons.map((i) =>
      `<li><span class="cs-icon-glyph">${icon(i)}</span>${esc(i.name)}</li>`).join("")}</ul>`, "icons")}
    ${group(p.statesLabel, `<div class="cs-navbar"><span class="cs-navbar-active">${icon(p.active)}${esc(p.active.name)}</span>` +
      `${p.states.map((i) => `<span class="cs-navbar-icon" role="img" aria-label="${esc(i.name)}">${icon(i)}</span>`).join("")}</div>`)}
  </div>`;

/* a picture filling the panel (an exported Figma frame); slot: true shows its label until the file exists */
const image = (p) => `<div class="cs-ds cs-ds--image">${p.image.slot ? slot(p.image) : fig(p.image)}</div>`;

/* a tab panel's content, by kind (each tab's own why note follows it) */
const PANELS = { phones: (p) => phones(p.screens), swatches, type, icons, image };
export const renderPanel = (L) => (p) => `${PANELS[p.kind](p)}${whyNote(p.why, L)}`;
