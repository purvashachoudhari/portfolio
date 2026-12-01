import { esc } from "../html.js";
import { initSlots } from "../case/parts.js";
import { caseIntro, caseStats, playStats } from "../case/intro.js";
import { caseMenu, spyMenu } from "../case/menu.js";
import { caseSection } from "../case/blocks.js";
import { initTabs } from "../case/tabs.js";
import { initEtcCovers } from "../case/components/etcCover.js";
import { initChatCovers } from "../case/components/chatCover.js";
import { initNotifyCovers } from "../case/components/notifyCover.js";
import { initGratefulCovers } from "../case/components/gratefulCover.js";
import { comingSoon } from "../case/components/comingSoon.js";
import { initArrivalRows } from "../case/components/arrivalRow.js";
import { initCaseMedia } from "../case/components/caseMedia.js";

/* /work/<slug>: the case study template (Figma "Case Study — Mera Monitor", 3133:12546). It only renders the case's data
   (src/content/cases/<case>.js) with the shared parts in src/ui/case/: the cover + about/meta, at a glance + key numbers, then a sticky side menu beside the Situation / Task / Action / Result
   sections. Colours come from the case's theme ([data-case="<theme>"]). A case with comingSoon: true shows only its
   cover, then the "Coming soon" block. */

function mount(page, scroller) {
  /* the header (outside the page content) takes the case's theme too, so a case can restyle it */
  const shell = scroller.parentElement, theme = page.querySelector("[data-case]")?.dataset.case;
  if (theme) shell.dataset.case = theme;
  initSlots(page);
  const stops = [spyMenu(page, scroller), playStats(page, scroller), initTabs(page, scroller), initEtcCovers(page, scroller), initChatCovers(page), initNotifyCovers(page), initGratefulCovers(page), initArrivalRows(page, scroller), initCaseMedia(page, scroller)];
  return () => { stops.forEach((f) => f()); delete shell.dataset.case; };
}

/* everything under the cover: at a glance + key numbers, then the side menu beside the sections */
const caseBody = (c, L) => `${caseStats(c, L)}
  <div class="cs-body">
    ${caseMenu(c, L)}
    <div class="cs-content">${c.sections.map((s, i) => caseSection(s, L, i + 1)).join("")}</div>
  </div>`;

export default (c) => ({
  title: c.title,
  bg: c.bg || "#FFFFFF",   // the page colour behind the content: the case's --c-bg (the case file repeats it as bg)
  html: `<div class="cs" data-case="${esc(c.theme)}">
  ${caseIntro(c)}
  ${c.comingSoon ? comingSoon(c.soon) : caseBody(c, c.labels)}
</div>`,
  mount
});
