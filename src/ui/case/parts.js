import { esc, media } from "../html.js";

/* small pieces every case study part uses */
export const lines = (v) => v.map(esc).join("<br>");
export const label = (text, mod = "") => `<p class="cs-label${mod ? ` cs-label--${mod}` : ""}">${esc(text)}</p>`;
export const card = (inner, mod = "") => `<div class="cs-card${mod ? ` cs-card--${mod}` : ""}">${inner}</div>`;

/* WhyNote: the white speech bubble with the upright "Why" sticker (labels.why can rename it; "Why" by default) */
export const whyNote = (text, L) => (text ? `<aside class="cs-why"><div class="cs-why-bubble"><span class="cs-sticker">${esc(L.why || "Why")}</span><p>${esc(text)}</p></div></aside>` : "");

/* a picture at its column's width, scaled down with its own proportions (width / height = the file's pixels) */
const ratio = (m) => (m.width && m.height ? `style="aspect-ratio:${+m.width} / ${+m.height}"` : "");
export const fig = (m) => media(m, "cs-img cs-img--fig", ratio(m));
/* an image slot for a file that may not be there yet: its label shows in a dashed box until the image loads (initSlots) */
export const slot = (m) => `<div class="ph cs-img cs-img--fig cs-img--slot" ${ratio(m)}><span class="cs-slot-label">${esc(m.label)}</span>` +
  `<img src="${esc(m.image)}" alt="${esc(m.alt)}" loading="lazy" decoding="async"></div>`;

export function initSlots(page) {
  for (const img of page.querySelectorAll(".cs-img--slot img")) {
    const box = img.parentElement, ok = () => box.classList.add("is-filled"), missing = () => img.remove();
    if (img.complete) (img.naturalWidth ? ok : missing)();
    else { img.addEventListener("load", ok, { once: true }); img.addEventListener("error", missing, { once: true }); }
  }
}
