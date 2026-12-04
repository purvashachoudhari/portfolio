import { esc } from "../lib/html.js";

/* Subheading: the accent bar and the title, with an optional one-line body under it (either may be left out) */
export const subheading = (title, body) => (title || body) ? `<div class="cs-sub">${title ? `<h3 class="cs-sub-title">${esc(title)}</h3>` : ""}` +
  `${body ? `<p class="cs-sub-body">${esc(body)}</p>` : ""}</div>` : "";
