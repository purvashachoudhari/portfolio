import { WORK } from "../../content/work.js";
import { CASES } from "../../content/cases/index.js";
import { esc, media } from "../html.js";
import { comingSoonTag } from "../../components/case/ComingSoon.js";
import { etcCover, initEtcCovers } from "../../components/case/EtcCover.js";

/* /work: 2-column grid of project cards. A card with a case study links to /work/<slug>; its image carries
   data-case so the card → case-study transition can morph it into the case's cover. A case with a video cover (ETC)
   shows that cover on its card too, playing on hover (src/components/case/EtcCover.js). */
function card(p) {
  const linked = p.case && CASES[p.case];
  const shared = linked ? `data-case="${esc(p.case)}"` : "";
  const image = linked?.hero.video ? etcCover(linked.hero, "card", shared) : media({ image: p.image, alt: p.alt, width: p.width, height: p.height }, "card-img", shared);
  const inner = `${image}
    <ul class="chips">${p.tag ? comingSoonTag(p.tag) : ""}${p.chips.map((c) => `<li class="chip">${esc(c)}</li>`).join("")}</ul>
    <div class="card-text"><h2 class="card-title">${esc(p.title)}</h2><p class="card-desc">${esc(p.summary)}</p></div>`;
  if (linked) return `<li><a class="card card--link" href="/work/${esc(p.case)}">${inner}</a></li>`;
  if (p.link) return `<li><a class="card card--link" href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">${inner}</a></li>`;
  return `<li><article class="card">${inner}</article></li>`;
}

export default () => ({
  title: WORK.title,
  bg: "#FFFFFF",
  html: `<ul class="work-grid">${WORK.projects.map(card).join("")}</ul>`,
  mount: (page, scroller) => initEtcCovers(page, scroller)
});
