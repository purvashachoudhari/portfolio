import { esc } from "../html.js";
import { reduce } from "../../motion.js";

/* the sticky side menu (a sticky pill row on tablets, a tab bar under the page header on phones, page.css): one link per section */
export const caseMenu = (c, L) => `<nav class="cs-menu" aria-label="${esc(L.menu)}">${c.sections.map((s) => `<a href="#${esc(s.id)}">${esc(s.menu)}</a>`).join("")}</nav>`;

/* the spot in the scroller (from its top) that decides which section is "current" */
const SPY_LINE = 0.3;

/* scroll-spy: the menu follows the section in view; clicking an item smooth-scrolls there */
export function spyMenu(page, scroller) {
  const links = [...page.querySelectorAll(".cs-menu a")];
  if (!links.length) return () => {};   // no side menu (a case that is coming soon)
  const sections = links.map((a) => page.querySelector(a.getAttribute("href")));
  let active = -1, raf = 0, lockUntil = 0;
  const setActive = (i) => {
    if (i === active) return; active = i;
    links.forEach((a, j) => (j === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    /* the pill row / tab bar may scroll sideways: keep the current item in view */
    const row = links[i]?.parentElement;
    if (row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: links[i].offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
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
  const onEnd = () => { lockUntil = 0; spy(); };   // scrollend (where supported) releases the click lock as soon as the scroll lands
  const onClick = (e) => {
    const a = e.target.closest("a"); if (!a) return;
    e.preventDefault();
    const i = links.indexOf(a), s = sections[i];
    setActive(i); lockUntil = performance.now() + 900;
    const y = scroller.scrollTop + s.getBoundingClientRect().top - scroller.getBoundingClientRect().top - parseFloat(getComputedStyle(s).scrollMarginTop || 0);
    scroller.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    s.querySelector("h2").focus({ preventScroll: true });
  };
  const menu = page.querySelector(".cs-menu");
  scroller.addEventListener("scroll", onScroll, { passive: true });
  scroller.addEventListener("scrollend", onEnd);
  menu.addEventListener("click", onClick);
  spy();
  return () => { scroller.removeEventListener("scroll", onScroll); scroller.removeEventListener("scrollend", onEnd); menu.removeEventListener("click", onClick); cancelAnimationFrame(raf); };
}
