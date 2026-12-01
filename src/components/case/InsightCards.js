import { esc } from "../../ui/html.js";
import { arrivalRow } from "./ArrivalRow.js";
import { chip } from "./Chip.js";
import { subheading } from "../../ui/case/parts.js";
import "./InsightCards.css";

/* InsightCards: the numbered cards in a row (Figma "Card row", 3236:35437), in an ArrivalRow (ArrivalRow.js: the row,
   its slots, and the one-by-one arrival on scroll with arrival: "sequential"). Not interactive.
   Used for the research insights, the Task cards (blocks.js) and the competitor pointers (CompetitorAnalysis.js).
   block: { title, lead, arrival, pinAt, hold, narrow, items: [{ source?, stat?, title: [line 1, line 2], text | points: [...] | groups: [{ tag, text }] }] };
   the subheading (title, lead) pins with the cards. pinned: what pins instead, when a whole section top pins with them
   ({ head, section }: see ArrivalRow.js). The number (01, 02…) comes from the order; a heading's parts go on their own
   lines (a <br> between); under it a card carries a paragraph (text), a list of points (no markers) or tagged paragraphs
   (groups: a Chip, then its text). An item with a stat (Dining, Figma 3293:14774) is drawn as a stat card instead: a
   band in the case's --c-lime with the number and the source Chip over the big stat, then the title and the text. */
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
  cards: b.items.map((i, n) => {
    const num = `<p class="ic-num" aria-hidden="true">${String(n + 1).padStart(2, "0")}</p>`, title = [].concat(i.title).map(esc).join("<br>");
    return i.stat ? `<div class="ic-card ic-card--stat">
    <div class="ic-band"><div class="ic-band-top">${num}${i.source ? chip(i.source) : ""}</div><p class="ic-stat">${esc(i.stat)}</p></div>
    <div class="ic-body"><h4 class="ic-title">${title}</h4>${body(i)}</div>
  </div>` : `<div class="ic-card">
    ${num}
    ${i.source ? chip(i.source) : ""}
    <h4 class="ic-title">${title}</h4>
    ${body(i)}
  </div>`;
  })
});
