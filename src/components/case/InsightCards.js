import { esc } from "../../ui/html.js";
import { arrivalRow } from "./ArrivalRow.js";
import { chip } from "./Chip.js";
import { subheading } from "../../ui/case/parts.js";
import "./InsightCards.css";

/* InsightCards: the numbered cards in a row (Figma "Card row", 3236:35437), in an ArrivalRow (ArrivalRow.js: the row,
   its slots, and the one-by-one arrival on scroll with arrival: "sequential"). Not interactive. Used for the research
   insights and the competitor pointers (CompetitorAnalysis.js).
   block: { title, arrival, pinAt, items: [{ source, title: [line 1, line 2?], text | points: [...] }] }; the title pins
   with the cards. The number (01, 02…) comes from the order; a heading's parts go on their own lines (a <br> between);
   a card carries a paragraph (text) or a bullet list (points). */
export const insightCards = (b) => arrivalRow({
  head: subheading(b.title, b.lead),
  arrival: b.arrival,
  pinAt: b.pinAt,
  cards: b.items.map((i, n) => `<div class="ic-card">
    <p class="ic-num" aria-hidden="true">${String(n + 1).padStart(2, "0")}</p>
    ${chip(i.source)}
    <h4 class="ic-title">${[].concat(i.title).map(esc).join("<br>")}</h4>
    ${i.points ? `<ul class="ic-points">${i.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : `<p class="ic-text">${esc(i.text)}</p>`}
  </div>`)
});
