import { WORK } from "../../content/work.js";
import { CASES } from "../../content/cases/index.js";
import { esc, media } from "../html.js";
import { etcCover, initEtcCovers } from "../case/components/etcCover.js";
import { chatCover, initChatCovers } from "../case/components/chatCover.js";
import { notifyCover, initNotifyCovers } from "../case/components/notifyCover.js";
import { gratefulCover, initGratefulCovers } from "../case/components/gratefulCover.js";
import { initCursorChips } from "../cursorChip.js";

/* /work: 2-column grid of project cards. A card with a case study links to /work/<slug>; its image carries data-case =
   the case's theme, so it has the case's colours (the [data-case="<theme>"] variables; a theme isn't always the slug:
   Mera's is "mera", its slug "meramonitor"). A case with a video cover (ETC)
   shows that cover on its card too, playing on hover (src/ui/case/components/etcCover.js); Mera's chat cover shows on its
   card with only its typing dots (src/ui/case/components/chatCover.js), Dining's notification cover with only its bell
   (src/ui/case/components/notifyCover.js), Grateful's wishes cover with only its typing dots
   (src/ui/case/components/gratefulCover.js). On a mouse, a case-study card swaps the cursor for a "View" chip in the
   case's colours (data-cursor, src/ui/cursorChip.js; colours: cursor in the case's content file).
   A case with comingSoon: true is a plain card (no link), its chip says "Coming soon" in the same colours; on touch a
   "Coming soon" chip in those colours sits on its top-right corner instead (.card-soon, page.css). */
function card(p) {
  const linked = p.case && CASES[p.case];
  const themed = linked ? `data-case="${esc(linked.theme)}"` : "";
  const image = linked?.hero.video ? etcCover(linked.hero, "card", themed)
    : linked?.hero.chat ? chatCover(linked.hero, "card", themed)
    : linked?.hero.notify ? notifyCover(linked.hero, "card", themed)
    : linked?.hero.cover ? gratefulCover(linked.hero, "card", themed)
    : media({ image: p.image, alt: p.alt, width: p.width, height: p.height, }, "card-img", themed);
  const inner = `${image}
    <ul class="chips">${p.chips.map((c) => `<li class="chip">${esc(c)}</li>`).join("")}</ul>
    <div class="card-text"><h2 class="card-title">${esc(p.title)}</h2><p class="card-desc">${esc(p.summary)}</p></div>`;
  const bg = linked?.cursor?.bg, ink = linked?.cursor?.ink;
  const tint = `${bg ? ` data-cursor-bg="${esc(bg)}"` : ""}${ink ? ` data-cursor-ink="${esc(ink)}"` : ""}`;
  if (linked?.comingSoon) {
    const vars = `${bg ? `--chip-bg:${esc(bg)};` : ""}${ink ? `--chip-ink:${esc(ink)};` : ""}`;
    return `<li><article class="card card--soon" aria-disabled="true" data-cursor="Coming soon"${tint}>${inner}
    <span class="card-soon" aria-hidden="true"${vars ? ` style="${vars}"` : ""}>Coming soon</span></article></li>`;
  }
  if (linked) return `<li><a class="card card--link" href="/work/${esc(p.case)}" data-cursor="View"${tint}>${inner}</a></li>`;
  if (p.link) return `<li><a class="card card--link" href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">${inner}</a></li>`;
  return `<li><article class="card">${inner}</article></li>`;
}

export default () => ({
  title: WORK.title,
  bg: "#FFFFFF",
  html: `<ul class="work-grid">${WORK.projects.map(card).join("")}</ul>`,
  mount: (page, scroller) => {
    const stops = [initEtcCovers(page, scroller), initChatCovers(page), initNotifyCovers(page), initGratefulCovers(page), initCursorChips(page)];
    return () => stops.forEach((f) => f());
  }
});
