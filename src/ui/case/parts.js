import { esc, media } from "../html.js";

/* small pieces every case study part uses */
export const lines = (v) => v.map(esc).join("<br>");
export const label = (text, mod = "") => `<p class="cs-label${mod ? ` cs-label--${mod}` : ""}">${esc(text)}</p>`;
export const card = (inner, mod = "") => `<div class="cs-card${mod ? ` cs-card--${mod}` : ""}">${inner}</div>`;

/* SectionHeading (Figma 3133:12546 style A): the big index number (01…), then the label (the menu name) over the title,
   their bottoms lined up. n: the section's place, from 1 */
export const sectionHeading = (s, n) => `<header class="cs-head"><p class="cs-index" aria-hidden="true">${String(n).padStart(2, "0")}</p>` +
  `<div class="cs-head-text"><p class="cs-lap">${esc(s.menu)}</p><h2 class="cs-title" id="${esc(s.id)}-h" tabindex="-1">${esc(s.heading)}</h2></div></header>`;
/* Subheading: the accent bar and the title, with an optional one-line body under it (either may be left out) */
export const subheading = (title, body) => (title || body) ? `<div class="cs-sub">${title ? `<h3 class="cs-sub-title">${esc(title)}</h3>` : ""}` +
  `${body ? `<p class="cs-sub-body">${esc(body)}</p>` : ""}</div>` : "";

/* WhyNote: the white speech bubble with the upright "Why" sticker (labels.why can rename it; "Why" by default) */
export const whyNote = (text, L) => (text ? `<aside class="cs-why"><div class="cs-why-bubble"><span class="cs-sticker">${esc(L.why || "Why")}</span><p>${esc(text)}</p></div></aside>` : "");

/* a picture at its column's width, scaled down with its own proportions (width / height = the file's pixels) */
const ratio = (m) => (m.width && m.height ? `style="aspect-ratio:${+m.width} / ${+m.height}"` : "");
export const fig = (m) => media(m, "cs-img cs-img--fig", ratio(m));
/* an image slot for a file that may not be there yet: its label shows in a dashed box until the image loads (initSlots).
   missing: the asset's name, as data-missing, so a missing export is easy to find */
export const slot = (m) => `<div class="ph cs-img cs-img--fig cs-img--slot" ${ratio(m)}${m.missing ? ` data-missing="${esc(m.missing)}"` : ""}><span class="cs-slot-label">${esc(m.label)}</span>` +
  `<img src="${esc(m.image)}" alt="${esc(m.alt)}" loading="lazy" decoding="async"></div>`;

export function initSlots(page) {
  for (const img of page.querySelectorAll(".cs-img--slot img")) {
    const box = img.parentElement, ok = () => box.classList.add("is-filled"), missing = () => img.remove();
    if (img.complete) (img.naturalWidth ? ok : missing)();
    else { img.addEventListener("load", ok, { once: true }); img.addEventListener("error", missing, { once: true }); }
  }
}
