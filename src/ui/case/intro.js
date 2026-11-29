import { esc, media } from "../html.js";
import { lines, label } from "./parts.js";
import { etcCover } from "../../components/case/EtcCover.js";

/* CaseIntro: the cover (the Work card's banner, so the card ⇄ cover morph shows one picture, or a video cover when
   hero.video is set: the ETC cover), then the about + meta columns */
export const caseIntro = (c) => `<section class="cs-intro" aria-label="Overview">
    ${c.hero.video ? etcCover(c.hero, "hero") : media(c.hero, "case-hero")}
    <div class="cs-meta">
      <div class="cs-about"><h2>${esc(c.about.title)}</h2><p>${esc(c.about.text)}</p></div>
      ${c.meta.map((m) => `<div class="cs-meta-item"><h3>${esc(m.label)}</h3><p>${lines(m.value)}</p></div>`).join("")}
    </div>
  </section>`;

/* StatRow: the "at a glance" cards, then the key numbers */
export const caseStats = (c, L) => `<section class="cs-glance" aria-label="${esc(L.glance)}">
    <div class="cs-row">${c.glance.map((g) => `<div class="cs-card cs-card--outline">${label(g.label)}<p class="cs-text">${esc(g.text)}</p></div>`).join("")}</div>
    <dl class="cs-numbers">${c.numbers.map((n) => `<div class="cs-number"><dt>${esc(n.label)}</dt><dd>${esc(n.value)}</dd></div>`).join("")}</dl>
  </section>`;
