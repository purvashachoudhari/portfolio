import { esc } from "../../ui/html.js";
import { arrivalRow } from "./ArrivalRow.js";
import { chip } from "./Chip.js";
import { subheading } from "../../ui/case/parts.js";
import "./InsightCards.css";

/* InsightCards: the numbered cards in a row (Figma "Card row", 3236:35437), in an ArrivalRow (ArrivalRow.js: the row,
   its slots, and the one-by-one arrival on scroll with arrival: "sequential"). Not interactive.
   Used for the research insights, the Task cards (blocks.js) and the competitor pointers (CompetitorAnalysis.js).
   block: { title, lead, arrival, pinAt, hold, narrow, items: [{ source?, title: [line 1, line 2], text | points: [...] | groups: [{ tag, text }] }] };
   the subheading (title, lead) pins with the cards. pinned: what pins instead, when a whole section top pins with them
   ({ head, section }: see ArrivalRow.js). The number (01, 02…) comes from the order; a heading's parts go on their own
   lines (a <br> between); under it a card carries a paragraph (text), a bullet list (points) or tagged paragraphs
   (groups: a Chip, then its text). */
const body = (i) => i.groups ? i.groups.map((g) => `<div class="ic-group">${chip(g.tag)}<p class="ic-text">${esc(g.text)}</p></div>`).join("")
  : i.points ? `<ul class="ic-points">${i.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`
  : `<p class="ic-text">${esc(i.text)}</p>`;

export const insightCards = (b, pinned) => arrivalRow({
  head: pinned ? pinned.head : subheading(b.title, b.lead),
  section: !!pinned?.section,
  arrival: b.arrival,
  pinAt: b.pinAt,
  hold: b.hold,
  narrow: b.narrow,
  cards: b.items.map((i, n) => `<div class="ic-card">
    <p class="ic-num" aria-hidden="true">${String(n + 1).padStart(2, "0")}</p>
    ${i.source ? chip(i.source) : ""}
    <h4 class="ic-title">${[].concat(i.title).map(esc).join("<br>")}</h4>
    ${body(i)}
  </div>`)
});
