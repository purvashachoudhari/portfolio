import { TICKER, AR, NOT_FOUND, SITE_NAME } from "../content/site.js";
import { CASES } from "../content/cases/index.js";
import { ui } from "../state.js";
import { reduce, EASE_OUT, EASE_IN, T } from "../motion.js";
import { esc } from "./html.js";
import workView from "./views/work.js";
import caseView from "./views/caseStudy.js";
import aboutView from "./views/about.js";
import messageView from "./views/message.js";

/* the inner-page shell: an off-white sheet over the island with the ticker on top and the page scrolling below it.
     enter(route)    island → page: the island blurs and dims, the frosted sheet slides up; once it covers the screen
                     the island's render loop pauses (ui.covered)
     leave(resume)   page → island: the reverse; resume() restarts the island loop first, so it's live under the sheet
     swap(from, to)  page → page: content crossfades and rises 8px; the ticker, title spot and nav stay put.
                     Work card → case study morphs the card image into the cover (View Transitions API, else crossfade)
     show(route)     direct load of a page: no animation */
const html = document.documentElement;
const shell = document.getElementById("shell");
shell.innerHTML = `<div class="ticker" aria-label="Highlights"><div class="ticker-move"></div></div><div class="shell-scroll"><main class="page" id="page"></main></div>`;
const scroller = shell.querySelector(".shell-scroll"), page = shell.querySelector(".page");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const ISLAND_THEME = themeMeta.content, PAGE_THEME = "#2E78B5";

/* ---------- ticker: enough copies of the track to fill the bar, scrolled by exactly one track width = seamless ---------- */
const tickerMove = shell.querySelector(".ticker-move");
const track = (hidden) => `<ul class="ticker-track"${hidden ? ' aria-hidden="true"' : ""}>${TICKER.map((t) => `<li>${esc(t)}</li><li class="dot" aria-hidden="true">•</li>`).join("")}</ul>`;
function layoutTicker() {
  tickerMove.innerHTML = track(false);
  const w = tickerMove.firstElementChild.getBoundingClientRect().width;
  if (!w) return;
  const copies = Math.ceil(window.innerWidth / w) + 1;
  tickerMove.innerHTML = track(false) + Array.from({ length: copies }, () => track(true)).join("");
  tickerMove.style.setProperty("--shift", `${w}px`);
  tickerMove.style.setProperty("--dur", `${(w / T.tickerSpeed).toFixed(2)}s`);
}
let tickerW = 0;
const relayout = () => { if (shell.hidden || window.innerWidth === tickerW) return; tickerW = window.innerWidth; layoutTicker(); };
window.addEventListener("resize", relayout);
document.fonts?.ready.then(() => { tickerW = 0; relayout(); });

/* ---------- rendering a page ---------- */
const VIEWS = {
  work: () => workView(),
  case: (r) => caseView(CASES[r.slug]),
  about: () => aboutView(),
  ar: () => messageView(AR),
  notfound: () => messageView(NOT_FOUND, { href: "/work", label: "See my work" })
};
let cleanup = null;
function render(route) {
  cleanup?.(); cleanup = null;
  const v = VIEWS[route.name](route);
  page.dataset.view = route.name;
  page.innerHTML = `<header class="page-head"><h1 class="page-title page-title--${v.size}" tabindex="-1">${esc(v.title)}</h1></header><div class="page-content">${v.html}</div>`;
  shell.style.setProperty("--page-bg", v.bg);
  document.title = `${v.title} — ${SITE_NAME}`;
  cleanup = v.mount?.(page, scroller) || null;
}
const focusTitle = () => page.querySelector(".page-title")?.focus({ preventScroll: true });

/* the island's own elements go inert while a page is up (and the page while the island is) */
const islandEls = () => document.querySelectorAll("#gl, .top, .view, .start, .bottom, #nogl");
function pageMode(on) {
  islandEls().forEach((el) => (el.inert = on));
  html.classList.toggle("page-open", on);
  themeMeta.content = on ? PAGE_THEME : ISLAND_THEME;
}

/* scroll position per page, restored on Back/Forward */
const scrollMem = new Map();
let shownPath = null;
const remember = () => { if (shownPath) scrollMem.set(shownPath, scroller.scrollTop); };

/* ---------- transitions ---------- */
const play = (el, frames, opts) => el.animate(frames, { fill: "both", ...opts });
const finished = (a) => a.finished.catch(() => {});

export function show(route) {
  render(route); shownPath = route.path;
  shell.hidden = false; shell.inert = false;
  ui.page = route.name; ui.covered = true;
  pageMode(true); relayout();
}

export async function enter(route) {
  render(route); shownPath = route.path; scroller.scrollTop = 0;
  ui.page = route.name; ui.covered = false;
  pageMode(true);
  shell.hidden = false; shell.inert = true; shell.classList.add("frost"); relayout();
  const a = reduce
    ? play(shell, [{ opacity: 0 }, { opacity: 1 }], { duration: T.reduced })
    : play(shell, [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], { duration: T.sheet, easing: EASE_OUT });
  await finished(a); a.cancel();
  shell.classList.remove("frost"); shell.inert = false;
  ui.covered = true;                       // fully covered: the island stops rendering
  focusTitle();
}

export async function leave(resumeIsland) {
  remember(); shownPath = null;
  ui.covered = false; resumeIsland?.();    // the island runs again under the sheet, from where it stopped
  shell.inert = true; shell.classList.add("frost");
  pageMode(false);                          // canvas un-blurs / un-dims alongside the slide
  const a = reduce
    ? play(shell, [{ opacity: 1 }, { opacity: 0 }], { duration: T.reduced })
    : play(shell, [{ transform: "translateY(0)" }, { transform: "translateY(100%)" }], { duration: T.sheet, easing: EASE_IN });
  await finished(a);
  shell.hidden = true; a.cancel(); shell.classList.remove("frost");
  cleanup?.(); cleanup = null; page.innerHTML = "";
  ui.page = null;
}

/* the image that carries over between the Work grid and a case study */
const sharedEl = (route) => route.name === "case" ? page.querySelector(".case-hero")
  : route.name === "work" && sharedSlug ? page.querySelector(`.card-img[data-case="${CSS.escape(sharedSlug)}"]`) : null;
let sharedSlug = null;

export async function swap(from, to, { pop = false } = {}) {
  remember();
  const y = pop ? scrollMem.get(to.path) || 0 : 0;
  sharedSlug = !reduce && ((from.name === "work" && to.name === "case") || (from.name === "case" && to.name === "work")) ? (to.slug || from.slug) : null;
  const update = () => { render(to); shownPath = to.path; ui.page = to.name; scroller.scrollTop = y; const el = sharedEl(to); if (el) el.style.viewTransitionName = "case-hero"; };

  if (document.startViewTransition) {
    const old = sharedEl(from); if (old) old.style.viewTransitionName = "case-hero";
    html.dataset.vt = sharedSlug ? "shared" : "swap";
    const vt = document.startViewTransition(update);
    await vt.finished.catch(() => {});
    delete html.dataset.vt;
    const el = sharedEl(to); if (el) el.style.viewTransitionName = "";
    sharedSlug = null;
  } else {
    /* fallback: quick fade out, then the new page fades in (content rising) */
    const out = play(page, [{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? T.reduced / 2 : 120 });
    await finished(out);
    update(); out.cancel();
    const title = page.querySelector(".page-head"), content = page.querySelector(".page-content");
    if (reduce) await finished(play(page, [{ opacity: 0 }, { opacity: 1 }], { duration: T.reduced / 2 }));
    else await Promise.all([
      finished(play(title, [{ opacity: 0 }, { opacity: 1 }], { duration: T.swap })),
      finished(play(content, [{ opacity: 0, transform: `translateY(${T.rise}px)` }, { opacity: 1, transform: "none" }], { duration: T.swap, easing: EASE_OUT }))
    ]).then(() => { title.getAnimations().forEach((a) => a.cancel()); content.getAnimations().forEach((a) => a.cancel()); });
    sharedSlug = null;
  }
  focusTitle();
}
