import { esc, media } from "../html.js";
import { reduce } from "../../motion.js";

/* /work/<slug>: cover + about/meta, then a sticky left menu beside the Situation / Task / Action / Result sections.
   The menu follows the section in view (scroll-spy); clicking an item smooth-scrolls there. */
const sectionHtml = (s) => `<section class="case-section" id="${esc(s.id)}" aria-labelledby="${esc(s.id)}-h">
  <header class="section-head"><p class="eyebrow">${esc(s.eyebrow)}</p><h2 class="section-title" id="${esc(s.id)}-h">${esc(s.heading)}</h2></header>
  ${(s.body || []).map((p) => `<p class="case-text">${esc(p)}</p>`).join("")}
  ${(s.media || []).map((m) => media(m, "case-frame")).join("")}
</section>`;

/* the spot in the scroller (from its top) that decides which section is "current" */
const SPY_LINE = 0.3;

function mount(page, scroller) {
  const links = [...page.querySelectorAll(".case-menu a")];
  const sections = links.map((a) => page.querySelector(a.getAttribute("href")));
  let active = -1, raf = 0, lockUntil = 0;
  const setActive = (i) => {
    if (i === active) return; active = i;
    links.forEach((a, j) => (j === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };
  const spy = () => {
    raf = 0;
    if (performance.now() < lockUntil) return;   // a click's smooth scroll is still running: keep the clicked item
    /* measured below the sticky page header (ticker + band), which covers the top of the scroller */
    const headH = scroller.querySelector(".shell-head")?.offsetHeight || 0;
    const top = scroller.getBoundingClientRect().top + headH, line = top + (scroller.clientHeight - headH) * SPY_LINE;
    let i = 0;
    sections.forEach((s, j) => { if (s.getBoundingClientRect().top <= line) i = j; });
    if (scroller.scrollTop > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) i = sections.length - 1;   // the last one can't reach the line
    setActive(i);
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(spy); };
  scroller.addEventListener("scroll", onScroll, { passive: true });
  /* scrollend (where supported) releases the click lock as soon as the scroll lands */
  const onEnd = () => { lockUntil = 0; spy(); };
  scroller.addEventListener("scrollend", onEnd);
  const menu = page.querySelector(".case-menu");
  const onClick = (e) => {
    const a = e.target.closest("a"); if (!a) return;
    e.preventDefault();
    const i = links.indexOf(a), s = sections[i];
    setActive(i); lockUntil = performance.now() + 900;
    const y = scroller.scrollTop + s.getBoundingClientRect().top - scroller.getBoundingClientRect().top - parseFloat(getComputedStyle(s).scrollMarginTop || 0);
    scroller.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    s.querySelector("h2").focus({ preventScroll: true });
  };
  menu.addEventListener("click", onClick);
  spy();
  return () => { scroller.removeEventListener("scroll", onScroll); scroller.removeEventListener("scrollend", onEnd); cancelAnimationFrame(raf); };
}

export default (c) => ({
  title: c.title,
  size: "md",
  bg: "#FFFFFF",
  html: `<section class="case-intro" aria-label="Overview">
    ${media(c.hero, "case-hero")}
    <div class="case-meta">
      <div class="case-about"><h2 class="case-about-title">About</h2><p>${esc(c.about)}</p></div>
      ${c.meta.map((m) => `<div class="meta-item"><h3 class="meta-label">${esc(m.label)}</h3><p class="meta-value">${m.value.map(esc).join("<br>")}</p></div>`).join("")}
    </div>
  </section>
  <div class="case-body">
    <nav class="case-menu" aria-label="Case study sections">${c.sections.map((s) => `<a href="#${esc(s.id)}">${esc(s.menu)}</a>`).join("")}</nav>
    <div class="case-content">${c.sections.map(sectionHtml).join("")}</div>
  </div>`,
  mount
});
