import { WORK } from "../../content/work.js";
import { CASES } from "../../content/cases/index.js";
import { esc, media } from "../html.js";
import { comingSoonTag } from "../../components/case/ComingSoon.js";

/* /work: 2-column grid of project cards. A card with a case study links to /work/<slug>; its image carries
   data-case so the card → case-study transition can morph it into the case's cover. */
function card(p) {
  const linked = p.case && CASES[p.case];
  const inner = `${media({ image: p.image, alt: p.alt, width: p.width, height: p.height }, "card-img", linked ? `data-case="${esc(p.case)}"` : "")}
    <ul class="chips">${p.tag ? comingSoonTag(p.tag) : ""}${p.chips.map((c) => `<li class="chip">${esc(c)}</li>`).join("")}</ul>
    <div class="card-text"><h2 class="card-title">${esc(p.title)}</h2><p class="card-desc">${esc(p.summary)}</p></div>`;
  return `<li>${linked ? `<a class="card card--link" href="/work/${esc(p.case)}">${inner}</a>` : `<article class="card">${inner}</article>`}</li>`;
}

export default () => ({
  title: WORK.title,
  bg: "#FFFFFF",
  html: `<ul class="work-grid">${WORK.projects.map(card).join("")}</ul>`
});
