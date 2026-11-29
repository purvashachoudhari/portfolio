import { esc } from "../../ui/html.js";
import "./ComingSoon.css";

/* ComingSoon: what a case study shows under its cover while the rest is unpublished (comingSoon: true in its case file).
   soon: { label, text, back: { label, href } }. comingSoonTag(label) is the matching chip for its Work card. */
export const comingSoon = (s) => `<section class="soon" aria-labelledby="soon-label">
    <h2 class="soon-label" id="soon-label">${esc(s.label)}</h2>
    <p class="soon-text">${esc(s.text)}</p>
    <a class="soon-btn" href="${esc(s.back.href)}">${esc(s.back.label)}</a>
  </section>`;

export const comingSoonTag = (label) => `<li class="chip chip--soon">${esc(label)}</li>`;
