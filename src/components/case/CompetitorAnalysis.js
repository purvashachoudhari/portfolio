import { esc } from "../../ui/html.js";
import { marquee } from "./Marquee.js";
import { insightCards } from "./InsightCards.js";
import { chipRow } from "./Chip.js";
import { subheading } from "../../ui/case/parts.js";
import "./CompetitorAnalysis.css";

/* CompetitorAnalysis (Mera, Figma "Group · Competitor analysis", 3249:25810). One pinned scene (ArrivalRow.js), then
   the carried box:
     scene     the subheading (block title), the board and the cards pin together under the page header (pinAt) while
               the cards come in one by one on scroll, exactly like the research insights (InsightCards.js); hold:
               a short extra pinned scroll after the last card, then the page carries on
       board     the research board sliding right → left in a Marquee (Marquee.js), still scrolling while pinned;
                 300 px tall, shrinking to 200 px on short screens so the pinned scene fits (data-ar-fit)
       cards     one per product looked at
     narrow (under 900 px wide): no pin; the cards sit in a sideways-swipeable row (narrow: "swipe")
     carried   the label + chips of what went into the redesign (Chip.js)
   block: { title, lead, board: { image, alt, width, height }, arrival, pinAt, hold,
            competitors: [{ source, title: [...], points: [...] }], carried: { label, items } } */
export const competitorAnalysis = (b) => {
  const m = b.board;
  const board = marquee({ className: "ca-board", speed: "45s", attrs: 'data-ar-fit="200"',
    items: [`<img src="${esc(m.image)}" alt="${esc(m.alt)}" width="${+m.width}" height="${+m.height}" decoding="async">`] });
  return `${insightCards({ arrival: b.arrival, pinAt: b.pinAt, hold: b.hold, narrow: "swipe", items: b.competitors },
      { head: subheading(b.title, b.lead) + board })}
  <div class="ca-carried">
    <p class="ca-carried-label">${esc(b.carried.label)}</p>
    ${chipRow(b.carried.items)}
  </div>`;
};
