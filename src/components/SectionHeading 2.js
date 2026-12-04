import { esc } from "../lib/html.js";

/* SectionHeading (Figma 3133:12546 style A): the big index number (01…), then the label (the menu name) over the title,
   their bottoms lined up. n: the section's place, from 1 */
export const sectionHeading = (s, n) => `<header class="cs-head"><p class="cs-index" aria-hidden="true">${String(n).padStart(2, "0")}</p>` +
  `<div class="cs-head-text"><p class="cs-lap">${esc(s.menu)}</p><h2 class="cs-title" id="${esc(s.id)}-h" tabindex="-1">${esc(s.heading)}</h2></div></header>`;
