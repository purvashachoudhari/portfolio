import { ui } from "../state.js";
import { createSplashTransition } from "./pageTransition.js";

/* full-screen section pages over the island, routed by the URL hash (#key, #key/sub).
   registerPage(key, render, { name, sky }) makes the page (name + sky = the splash transition's title and colours); render(body, sub) fills it and returns the heading to focus.
   Opening/closing uses the sky splash in pageTransition.js (name + sky colours). To give another section a page,
   register it the way src/ui/workPage.js does: openSection() then opens the page instead of the dialog. */

const pages = {};
let current = null;          // { key, sub } of the page on screen
let busy = false, trigger = null, closing = false, booted = false;
const cleanURL = () => location.pathname + location.search;

export const hasPage = (key) => key in pages;

export function registerPage(key, render, { name = key, sky = ["#2A6AA4", "#3373AD"] } = {}) {
  const panel = document.createElement("section");
  panel.className = "page"; panel.id = `page-${key}`; panel.hidden = true;
  panel.innerHTML = `<div class="page-scroll"><div class="page-body"></div></div>`;
  document.body.appendChild(panel);
  const scroller = panel.querySelector(".page-scroll"), body = panel.querySelector(".page-body");
  pages[key] = { panel, scroller, body, render, scroll: {}, transition: createSplashTransition({ name, sky }) };
  if (!booted) { booted = true; queueMicrotask(() => route(true)); }   // deep link on load
}

/* draw a view of the page (list or a sub-page) and move focus to its heading */
function show(p, sub, prevSub) {
  if (prevSub !== undefined) p.scroll[prevSub ?? ""] = p.scroller.scrollTop;
  const heading = p.render(p.body, sub);
  if (heading) { heading.tabIndex = -1; if (!heading.id) heading.id = `${p.panel.id}-h`; p.panel.setAttribute("aria-labelledby", heading.id); }
  p.scroller.scrollTop = p.scroll[sub ?? ""] || 0;
  return heading;
}

function parse() {
  const m = location.hash.match(/^#([\w-]+)(?:\/([\w-]+))?\/?$/);
  return m && pages[m[1]] ? { key: m[1], sub: m[2] || null } : null;
}
/* everything except the pages, their transition layers and the section nav goes inert while a page is up */
function setIslandInert(on) {
  [...document.body.children].forEach((el) => { if (!el.matches(".page, .splash, .sections, script")) el.inert = on; });
}
/* the section nav follows the page: its selected button */
function setNav(key) {
  window.dispatchEvent(new CustomEvent("pagechange", { detail: { key } }));
}

async function route(initial = false) {
  if (busy) return;
  const want = parse();
  if (want && current && want.key === current.key) {
    if (want.sub !== current.sub) { const prev = current.sub; current.sub = want.sub; show(pages[want.key], want.sub, prev)?.focus({ preventScroll: true }); }
    return;
  }
  if (!want && !current) return;
  busy = true;
  try {
    if (current) {
      const p = pages[current.key], key = current.key;
      ui.covered = false;
      if (!want) setNav(null);
      await p.transition.leave(p.panel);
      current = null; ui.page = null;                       // the island resumes
      setIslandInert(false);
      const back = trigger?.isConnected ? trigger : document.querySelector(`.sections [data-open="${key}"]`);
      trigger = null; back?.focus({ preventScroll: true });
    }
    if (want) {
      const p = pages[want.key];
      ui.page = want.key; current = { ...want };            // the island pauses
      setNav(want.key);
      setIslandInert(true);
      const heading = show(p, want.sub);
      await p.transition.enter(p.panel, { heading, instant: initial });
      ui.covered = true;                                     // fully open: the island stops rendering
      heading?.focus({ preventScroll: true });
    }
  } finally { busy = false; }
  /* the URL moved on while we were animating (back pressed mid-run, Esc…): catch up */
  const now = parse();
  if ((now?.key ?? null) !== (current?.key ?? null) || (now && now.sub !== current.sub)) route();
}

/* go to #key or #key/sub, as a new history entry */
export function navigate(hash) {
  if (location.hash === hash) return route();
  history.pushState({ pageDepth: (history.state?.pageDepth || 0) + 1 }, "", hash);
  route();
}
export function openPage(key, from) {
  if (!current && !busy) trigger = from || document.activeElement;
  navigate(`#${key}`);
}
/* back to the island: unwinds the history entries the pages added (so Back/Forward stay sensible) */
export function closePage() {
  const n = history.state?.pageDepth || 0;
  if (n > 0) { closing = true; history.go(-n); }
  else { history.replaceState(null, "", cleanURL()); route(); }
}

window.addEventListener("popstate", () => {
  if (closing) { closing = false; if (parse()) history.replaceState(null, "", cleanURL()); }   // landed on a deep-linked page entry
  route();
});
window.addEventListener("hashchange", () => route());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && ui.page && !document.querySelector("dialog[open]")) { e.preventDefault(); closePage(); }
});
