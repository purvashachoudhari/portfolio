import { esc } from "../../ui/html.js";
import { marquee } from "./Marquee.js";
import { insightCards } from "./InsightCards.js";
import { chipRow } from "./Chip.js";
import "./CompetitorAnalysis.css";

/* CompetitorAnalysis (Mera, Figma "Group · Competitor analysis", 3249:25810). The group title comes from the block
   (blocks.js); under it:
     board     the research board, 300 px tall, sliding right → left in a Marquee (Marquee.js)
     pointers  one card per product looked at: the research insight cards and their arrival (InsightCards.js), so with
               arrival: "sequential" they pin and come in one by one on scroll exactly like the research insights
     carried   the label + chips of what went into the redesign (Chip.js)
   block: { board: { image, alt, width, height }, arrival, pinAt, competitors: [{ source, title: [...], points: [...] }],
            carried: { label, items } } */
export const competitorAnalysis = (b) => {
  const m = b.board;
  return `${marquee({ className: "ca-board", speed: "45s",
      items: [`<img src="${esc(m.image)}" alt="${esc(m.alt)}" width="${+m.width}" height="${+m.height}" decoding="async">`] })}
  ${insightCards({ arrival: b.arrival, pinAt: b.pinAt, items: b.competitors })}
  <div class="ca-carried">
    <p class="ca-carried-label">${esc(b.carried.label)}</p>
    ${chipRow(b.carried.items)}
  </div>`;
};
