import { ABOUT } from "../../content/about.js";
import { esc, media, quoteCard } from "../html.js";

/* /about: intro + portrait, the interests masonry (four columns), then the events stats and photo strip */
const block = (b) => {
  const h = `--h:${Number(b.height) || 330}px`;
  return b.quote ? quoteCard(b.quote, h) : media(b.photo, "about-photo", `style="${h}"`);
};

export default () => {
  const { intro, interests, events } = ABOUT;
  return {
    title: ABOUT.title,
    size: "md",
    bg: "#F4F7FB",
    html: `<section class="about-intro">
      <div class="about-text"><h2 class="about-heading">${esc(intro.heading)}</h2>${intro.body.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      ${media(intro.portrait, "about-portrait")}
    </section>
    <section class="interests" aria-label="Interests">${interests.map((col) => `<div class="interests-col">${col.map(block).join("")}</div>`).join("")}</section>
    <section class="events" aria-labelledby="eventsH">
      <h2 class="events-heading" id="eventsH">${esc(events.heading)}</h2>
      <div class="events-stats">${events.stats.map((q) => quoteCard(q)).join("")}</div>
      <div class="events-photos">${events.photos.map((p) => media(p, "event-photo")).join("")}</div>
    </section>`
  };
};
