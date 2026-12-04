import { esc } from "../lib/html.js";

/* Card: a case study's plain card (.cs-card; mod: a modifier, e.g. "lg") and its small label (.cs-label); styles in src/pages/case/case.css */
export const label = (text) => `<p class="cs-label">${esc(text)}</p>`;
export const card = (inner, mod = "") => `<div class="cs-card${mod ? ` cs-card--${mod}` : ""}">${inner}</div>`;
