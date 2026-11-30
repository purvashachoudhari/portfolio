import { esc, media } from "../html.js";
import { label, card, fig, slot, whyNote } from "./parts.js";
import { caseTabs } from "./tabs.js";
import { phones, renderPanel } from "./panels.js";
import { insightCards } from "../../components/case/InsightCards.js";
import { arrivalRow } from "../../components/case/ArrivalRow.js";
import { caseMedia } from "../../components/case/CaseMedia.js";
import { competitorAnalysis } from "../../components/case/CompetitorAnalysis.js";
import { marquee } from "../../components/case/Marquee.js";

/* a block's content, by kind (each case file lists the kinds it uses) */
const KINDS = {
  lead: (b) => `<div class="cs-lead-row"><p class="cs-lead">${esc(b.text)}</p>${media(b.image, "cs-img cs-img--side")}</div>`,
  insights: (b) => insightCards(b),
  competitors: (b) => competitorAnalysis(b),
  /* the screenshots slide sideways in a loop (Marquee.js), each as tall as the strip */
  screens: (b) => marquee({ className: "cs-screens", speed: "35s", gap: "24px", items: b.images.map((m) =>
    `<img class="cs-screen" src="${esc(m.image)}" alt="${esc(m.alt)}"${m.width ? ` width="${+m.width}" height="${+m.height}"` : ""} loading="lazy" decoding="async">`) }),
  /* the task cards sit in an ArrivalRow: with arrival: "sequential" they arrive one by one on scroll. pinned: the
     section top and lead that pin with them (pin: "section", see caseSection) */
  tasks: (b, L, pinned) => arrivalRow({ head: pinned, section: !!pinned, arrival: b.arrival, pinAt: b.pinAt, slotRadius: "12px", cards: b.items.map((t) => card(`<p class="cs-num">${esc(t.num)}</p><h4 class="cs-card-title">${esc(t.title)}</h4>` +
    `${label(L.goal, "muted")}<p class="cs-text">${esc(t.goal)}</p>${label(L.whyFirst, "note")}<p class="cs-text cs-text--small">${esc(t.whyFirst)}</p>`)) }),
  image: (b) => media(b.image, "cs-img cs-img--wide"),
  action: (b, L) => `<h3 class="cs-action-title"><span class="cs-num">${esc(b.num)}</span>${esc(b.title)}</h3>${caseMedia(b.media || b.image, "cs-img cs-img--screen")}
    <div class="cs-row cs-row--action">${card(`${label(L.problem)}<p class="cs-text">${esc(b.problem)}</p>`)}${card(`${label(L.solution)}<p class="cs-text">${esc(b.solution)}</p>`)}${whyNote(b.why, L)}</div>`,
  results: (b) => `<div class="cs-grid cs-grid--2">${b.items.map((r) => card(`<p class="cs-result">${esc(r.value)}</p><p class="cs-text">${esc(r.text)}</p>`)).join("")}</div>`,
  /* size: "lg" = the bigger cards (18 px title and text, 24 px padding) */
  cards: (b) => { const lg = b.size === "lg";
    return `<div class="cs-row${lg ? " cs-row--lg" : ""}">${b.items.map((i) => card(`${label(i.label, lg ? "lg" : "")}<p class="cs-text">${esc(i.text)}</p>`, lg ? "lg" : "")).join("")}</div>`; },
  text: (b) => `<p class="cs-lead">${esc(b.text)}</p>`,
  counts: (b) => `<div class="cs-counts-fig">${fig(b.image)}<ul class="cs-counts">${b.items.map((i) =>
    `<li><span class="cs-count-label">${esc(i.label)}</span><span class="cs-count-value">${esc(i.value)}</span></li>`).join("")}</ul></div>`,
  rings: (b) => `${fig(b.image)}<ul class="cs-rings">${b.items.map((r) =>
    `<li><p class="cs-ring" style="--v:${+r.value}">${+r.value}%</p><p class="cs-ring-text">${esc(r.before)}<strong>${esc(r.bold)}</strong>${esc(r.after)}</p></li>`).join("")}</ul>`,
  figures: (b) => b.images.map((m) => (m.slot ? slot(m) : fig(m))).join(""),
  priorities: (b) => `<div class="cs-priorities">${fig(b.image)}<div class="cs-priorities-text">${b.intro ? `<p>${esc(b.intro)}</p>` : ""}` +
    `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div></div>`,
  testing: (b, L) => `${fig(b.image)}<ul class="cs-testing">${b.items.map((i) => { const t = i.type === "friction" ? "friction" : "improvement";
    return `<li class="cs-test cs-test--${t}"><p>${esc(i.text)}</p><span class="cs-test-tag">${esc(L[t])}</span></li>`; }).join("")}</ul>`,
  phones: (b) => phones(b.screens),
  tabs: (b, L) => caseTabs(b, renderPanel(L))
};

/* kinds that draw their own title and why note from the block's data (an action's numbered "01 Onboarding flow" heading,
   its why inside the problem / solution row). block() must not add the plain group heading or a second why for them,
   or every case study shows the title twice */
const OWN_TITLE = new Set(["action"]);
/* kinds that draw only their own group heading (the insight cards pin it together with their row); their why note stays */
const OWN_HEADING = new Set(["insights"]);

/* a block: [group: title, lead, content] then its why note (the title 20 px above its content, page.css --cs-group-gap).
   sectionHead: the section's header, when this block pins it (pin: "section"): the header and the block's lead then go
   to the kind (an ArrivalRow pins them with its cards), and the block starts the section (not attached) */
const block = (b, L, sectionHead = "") => {
  const own = OWN_TITLE.has(b.kind);
  const lead = b.lead ? `<p class="cs-lead">${esc(b.lead)}</p>` : "";
  const group = `<div class="cs-group${b.lead ? " cs-group--lead" : ""}">${b.title && !own && !OWN_HEADING.has(b.kind) ? `<h3 class="cs-group-title">${esc(b.title)}</h3>` : ""}` +
    `${sectionHead ? KINDS[b.kind](b, L, sectionHead + lead) : lead + KINDS[b.kind](b, L)}</div>`;
  return `<div class="cs-block cs-block--${esc(b.kind)}${b.attach && !sectionHead ? " is-attached" : ""}">${group}${own ? "" : whyNote(b.why, L)}</div>`;
};

/* a section: its label (the menu name) and heading, then its blocks. If its first block has pin: "section" (only kinds
   that take a sectionHead: tasks), that block renders the header itself, to pin it with its cards */
const PIN_SECTION = new Set(["tasks"]);
export const caseSection = (s, L) => {
  const head = `<header class="cs-head"><p class="cs-lap">${esc(s.menu)}</p><h2 class="cs-title" id="${esc(s.id)}-h" tabindex="-1">${esc(s.heading)}</h2></header>`;
  const pinsHead = s.blocks[0]?.pin === "section" && PIN_SECTION.has(s.blocks[0].kind);
  return `<section class="cs-section" id="${esc(s.id)}" aria-labelledby="${esc(s.id)}-h">
  ${pinsHead ? "" : head}
  ${s.blocks.map((b, i) => block(b, L, pinsHead && i === 0 ? head : "")).join("")}
</section>`;
};
