import { WORK } from "../../content/work.js";
import { CASES } from "../../content/cases/index.js";
import { esc, media } from "../html.js";
import { comingSoonTag } from "../../components/case/ComingSoon.js";
import { etcCover, initEtcCovers } from "../../components/case/EtcCover.js";
import { chatCover, initChatCovers } from "../../components/case/ChatCover.js";
import { notifyCover, initNotifyCovers } from "../../components/case/NotifyCover.js";

/* /work: 2-column grid of project cards. A card with a case study links to /work/<slug>; its image carries data-case =
   the case's theme, so it has the case's colours (the [data-case="<theme>"] variables; a theme isn't always the slug:
   Mera's is "mera", its slug "meramonitor"). A case with a video cover (ETC)
   shows that cover on its card too, playing on hover (src/components/case/EtcCover.js); Mera's chat cover shows on its
   card with only its typing dots (src/components/case/ChatCover.js), Dining's notification cover with only its bell
   (src/components/case/NotifyCover.js). */
function card(p) {
  const linked = p.case && CASES[p.case];
  const themed = linked ? `data-case="${esc(linked.theme)}"` : "";
  const image = linked?.hero.video ? etcCover(linked.hero, "card", themed)
    : linked?.hero.chat ? chatCover(linked.hero, "card", themed)
    : linked?.hero.notify ? notifyCover(linked.hero, "card", themed)
    : media({ image: p.image, alt: p.alt, width: p.width, height: p.height, }, "card-img", themed);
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
  mount: (page, scroller) => {
    const stops = [initEtcCovers(page, scroller), initChatCovers(page), initNotifyCovers(page)];
    return () => stops.forEach((f) => f());
  }
});
