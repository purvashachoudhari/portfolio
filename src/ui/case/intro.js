import { esc, media } from "../html.js";
import { label } from "./parts.js";
import { etcCover } from "./components/etcCover.js";
import { chatCover } from "./components/chatCover.js";
import { notifyCover } from "./components/notifyCover.js";
import { gratefulCover } from "./components/gratefulCover.js";
import { reduce } from "../../motion.js";

/* CaseIntro: the cover (the Work card's banner; or the cover component the card shares: the ETC video cover when hero.video is set, Mera's chat cover when hero.chat is, Dining's notification cover when hero.notify is, Grateful's wishes cover when hero.cover is), then the about +
   meta columns */
/* an intro value that's been filled in: not empty, and not a TBD placeholder (a field with none left is hidden) */
const filled = (v) => typeof v === "string" && v.trim() !== "" && !/\bTBD\b/i.test(v);

export const caseIntro = (c) => `<section class="cs-intro" aria-label="Overview">
    ${c.hero.video ? etcCover(c.hero, "hero") : c.hero.chat ? chatCover(c.hero, "hero") : c.hero.notify ? notifyCover(c.hero, "hero") : c.hero.cover ? gratefulCover(c.hero, "hero") : media(c.hero, "case-hero")}
    <div class="cs-meta">
      <div class="cs-about"><h2>${esc(c.about.title)}</h2><p>${esc(c.about.text)}</p></div>
      ${c.meta.map((m) => ({ ...m, value: m.value.filter(filled) })).filter((m) => m.value.length).map((m) => `<div class="cs-meta-item"><h3>${esc(m.label)}</h3><ul class="cs-meta-list">${m.value.map((v) => `<li>${esc(v)}</li>`).join("")}</ul></div>`).join("")}
    </div>
  </section>`;

/* StatRow: the "at a glance" cards, then the key numbers. --i: each item's place in its side, for the swipe-in stagger */
export const caseStats = (c, L) => `<section class="cs-glance" aria-label="${esc(L.glance)}">
    <div class="cs-row">${c.glance.map((g, i) => `<div class="cs-card cs-card--outline" style="--i:${i}">${label(g.label)}<p class="cs-text">${esc(g.text)}</p></div>`).join("")}</div>
    <dl class="cs-numbers">${c.numbers.map((n, i) => `<div class="cs-number" style="--i:${i}"><dt>${esc(n.label)}</dt><dd>${esc(n.value)}</dd></div>`).join("")}</dl>
  </section>`;

/* plays once when the glance area comes into view: the cards swipe in from the left and the numbers from the right,
   together (page.css .cs-glance.is-armed). Reduced motion (or no IntersectionObserver): it's simply shown */
export function playStats(page, scroller) {
  const el = page.querySelector(".cs-glance");
  if (!el || reduce || !("IntersectionObserver" in window)) return () => {};
  el.classList.add("is-armed");
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    el.classList.add("is-in");
  }, { root: scroller, threshold: 0.3 });
  io.observe(el);
  return () => io.disconnect();
}
