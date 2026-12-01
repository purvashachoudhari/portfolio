import { TICKER, NOT_FOUND, SITE_NAME } from "../content/site.js";
import { CASES } from "../content/cases/index.js";
import { ui } from "../state.js";
import { reduce, EASE_OUT, EASE_IN, T } from "../motion.js";
import { esc } from "./html.js";
import { navigate } from "../router.js";
import { closeStory } from "./story.js";
import workView from "./views/work.js";
import caseView from "./views/caseStudy.js";
import aboutView from "./views/about.js";
import resumeView from "./views/resume.js";
import messageView from "./views/message.js";
import playgroundView from "./views/playground.js";

/* the inner-page shell: a solid sheet over the island. Its sticky header (white announcement bar + blue band holding the page
   title) stays pinned while the content scrolls under it; the nav pill sits in the band (white glass) on laptops.
   Title and nav use the landing's edge margins (--frame-left, --frame-right); the content sits in the centered 1200px column.
     enter(route)    island → page: the hero title slides out left and the nav out right; the sheet rises; near the top
                     the page title slides in from the left and the nav from the right. Covered: the island's loop pauses (ui.covered)
     leave(resume)   page → island: the exact reverse; resume() restarts the island loop before the sheet drops
     swap(from, to)  page → page: the content swaps at once; the title rolls straight up or down in its one-line frame (up when
                     moving right in the nav, down when moving left); the nav stays put (only its highlight glides).
                     Into a case study its round back button's slot opens after the roll (the title slides right, the
                     arrow fades in); out of one it closes before the roll (the title slides back to the gutter)
     show(route)     direct load of a page: no animation
   prefers-reduced-motion: island ⇄ page is a 150ms fade; page → page is instant. */
const html = document.documentElement;
const shell = document.getElementById("shell");
shell.innerHTML = `<div class="shell-scroll"><header class="shell-head"><div class="ticker" aria-label="Highlights"><div class="ticker-move"></div></div><div class="band"><div class="title-row"><div class="title-frame"></div></div></div></header><main class="page" id="page"><div class="page-content"></div></main></div>`;
const scroller = shell.querySelector(".shell-scroll"), page = shell.querySelector(".page");
const head = shell.querySelector(".shell-head"), row = head.querySelector(".title-row"), frame = head.querySelector(".title-frame");
/* the header's real height (a long case title can wrap to two lines and make the band taller): sticky offsets use it */
new ResizeObserver(() => { if (head.offsetHeight) shell.style.setProperty("--head-h", `${head.offsetHeight}px`); }).observe(head);
/* a shadow under the header once the page has scrolled */
const shade = () => head.classList.toggle("scrolled", scroller.scrollTop > 0);
scroller.addEventListener("scroll", shade, { passive: true });
let content = page.querySelector(".page-content");
const nav = document.getElementById("nav"), hero = document.querySelector(".hero");
const phone = window.matchMedia("(max-width:768px)");   // the nav is the bottom tab bar there: it doesn't slide
const themeMeta = document.querySelector('meta[name="theme-color"]');
const ISLAND_THEME = themeMeta.content, PAGE_THEME = "#111111";   // inner pages: the status bar matches the ticker (--ticker-bg)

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
  resume: () => resumeView(),
  playground: () => playgroundView(),
  notfound: () => messageView(NOT_FOUND, { href: "/work", label: "See my work" })
};
/* nav order, for the title roll's direction (a case study sits just after Work) */
const ORDER = { work: 1, case: 1.5, playground: 2, resume: 3, about: 4, notfound: 5 };

let cleanup = null;
/* the page's content (the title is set separately, so it can roll) */
function render(route) {
  cleanup?.(); cleanup = null;
  const v = VIEWS[route.name](route);
  page.dataset.view = route.name;
  content.innerHTML = v.html;
  shell.style.setProperty("--page-bg", v.bg);
  document.title = `${v.title} — ${SITE_NAME}`;
  cleanup = v.mount?.(page, scroller) || null;
  return v;
}
function titleEl(v) {
  const h = document.createElement("h1");
  h.className = "page-title"; h.tabIndex = -1; h.textContent = v.title;   // one size and style on every page (page.css)
  return h;
}
const setTitle = (v) => frame.replaceChildren(titleEl(v));
const pageTitle = () => frame.querySelector(".page-title");
const focusTitle = () => pageTitle()?.focus({ preventScroll: true });

/* ---------- case studies: the round back button left of the title, back to Work ----------
   Back to Work = the browser's Back when Work is the page before (so Back / Forward stay in step), otherwise a new step to
   /work. Either way the title rolls back to "Work". Esc does the same, unless a pop-up is open */
const back = document.createElement("button");
back.type = "button"; back.className = "back-btn"; back.setAttribute("aria-label", "Back to Work");
back.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>`;
function backToWork() {
  if (ui.page !== "case") return;
  if (history.state?.prev === "/work") history.back(); else navigate("/work");
}
back.addEventListener("click", backToWork);
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.defaultPrevented || ui.modal || shell.hidden || shell.inert) return;
  if (ui.page === "case") { e.preventDefault(); backToWork(); }
});
/* it stays in the title row; only on case studies is it shown (.is-shown), elsewhere it collapses to nothing so the
   title sits at the gutter (page.css .back-btn). setBack shows / hides it at once (page ⇄ page animates it in titleSwap) */
/* the button's size and the title row's gap, read from page.css (.title-row --back-w / --title-gap: 48 / 16, 44 / 14 on phones) */
const rowVar = (name, fallback) => parseFloat(getComputedStyle(row).getPropertyValue(name)) || fallback;
row.prepend(back);
const setBack = (route) => back.classList.toggle("is-shown", route?.name === "case");

/* the island's own elements go inert while a page is up (and the page while the island is) */
const islandEls = () => document.querySelectorAll("#gl, .gate-layer, .top, .start, .bottom, #nogl");
function pageMode(on) {
  islandEls().forEach((el) => (el.inert = on));
  html.classList.toggle("page-open", on);
  themeMeta.content = on ? PAGE_THEME : ISLAND_THEME;
}

/* scroll position per page, restored on Back/Forward */
const scrollMem = new Map();
let shownPath = null;
const remember = () => { if (shownPath) scrollMem.set(shownPath, scroller.scrollTop); };

/* ---------- animation helpers ---------- */
const play = (el, frames, opts) => el.animate(frames, { fill: "both", ...opts });
const finished = (a) => a.finished.catch(() => {});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* an element's box where it rests, ignoring any slide offset it has now */
function restRect(el) {
  const t = el.style.translate; el.style.translate = "";
  const r = el.getBoundingClientRect(); el.style.translate = t;
  return r;
}
/* one distance for a title + nav pair, so both move the same way at the same speed and arrive together:
   far enough to take either fully off screen (with a little room for text shadows) */
function offPair(title) {
  const d = Math.ceil(Math.max(title ? restRect(title).right : 0, navSlides() ? window.innerWidth - restRect(nav).left : 0) + 24);
  return { left: `${-d}px 0`, right: `${d}px 0` };
}
/* the title (and, on laptops, the nav) slide together: same distance, duration, easing and start */
function slidePair(title, to, easing) {
  return Promise.all([slide(title, to && to.left, T.slide, easing), navSlides() && slide(nav, to && to.right, T.slide, easing)]);
}
/* slide an element (CSS `translate`, so it stacks on any transform it already has) and leave it where it lands */
async function slide(el, to, duration, easing) {
  if (!el) return;
  const from = el.style.translate || "0px 0px", end = to || "0px 0px";
  const a = el.animate([{ translate: from }, { translate: end }], { duration, easing, fill: "forwards" });
  await finished(a);
  el.style.translate = to || ""; a.cancel();
}

const navSlides = () => !phone.matches;
/* on inner pages the nav pill sits in the blue band, in white glass (switched while it's off screen) */
const navOnBand = (on) => html.classList.toggle("nav-band", on);
const park = (el, to) => { if (el) el.style.translate = to; };   // move off screen at once (it's hidden from view anyway)
const unpark = (el) => { if (el) el.style.translate = ""; };

/* ---------- lap + metrics pills and the story button: island only ---------- */
const pills = () => [...document.querySelectorAll(".lap, .watch, .story-btn")];
const statsBox = document.querySelector(".stats");
/* the offset that takes a pill off screen through its nearest edge */
function offEdge(el) {
  const r = el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
  const ways = [[r.left, `${-(r.right + 8)}px 0`], [W - r.right, `${W - r.left + 8}px 0`], [r.top, `0 ${-(r.bottom + 8)}px`], [H - r.bottom, `0 ${H - r.top + 8}px`]];
  return ways.reduce((a, b) => (b[0] < a[0] ? b : a))[1];
}
const hudOff = (off) => { html.classList.toggle("hud-off", off); statsBox?.setAttribute("aria-hidden", String(off)); };
/* out: slide to the nearest edge while fading (reduced motion: fade only), then hidden */
async function pillsOut() {
  if (html.classList.contains("hud-off")) return;
  closeStory({ returnFocus: false });        // the story pop-up doesn't follow you onto a page
  const anims = pills().map((el) => el.animate(reduce ? [{ opacity: 1 }, { opacity: 0 }]
    : [{ translate: "0 0", opacity: 1 }, { translate: offEdge(el), opacity: 0 }], { duration: reduce ? T.reduced : T.pills, easing: EASE_IN, fill: "forwards" }));
  await Promise.all(anims.map(finished));
  hudOff(true); anims.forEach((a) => a.cancel());
}
/* in: from that edge back to their places (reduced motion: fade only) */
async function pillsIn() {
  if (!html.classList.contains("hud-off")) return;
  const anims = pills().map((el) => el.animate(reduce ? [{ opacity: 0 }, { opacity: 1 }]
    : [{ translate: offEdge(el), opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: reduce ? T.reduced : T.pills, easing: EASE_OUT, fill: "backwards" }));
  hudOff(false);                             // same frame as the animations' first (off screen, transparent) frame: no flash
  await Promise.all(anims.map(finished));
}

/* ---------- island ⇄ page ---------- */
export function show(route) {
  const v = render(route); setTitle(v); setBack(route); shownPath = route.path;
  shell.hidden = false; shell.inert = false;
  ui.page = route.name; ui.covered = true;
  pageMode(true); navOnBand(true); hudOff(true); relayout(); shade();
}

export async function enter(route) {
  const v = render(route); setTitle(v); setBack(route); shownPath = route.path;
  ui.page = route.name; ui.covered = false;

  if (reduce) {
    pageMode(true); navOnBand(true);
    shell.hidden = false; shell.inert = true; relayout();
    scroller.scrollTop = 0; shade();
    const a = play(shell, [{ opacity: 0 }, { opacity: 1 }], { duration: T.reduced });
    await Promise.all([finished(a), pillsOut()]); a.cancel();
  } else {
    /* 1. the landing title out to the left, the nav pill out to the right */
    await Promise.all([slidePair(hero, offPair(hero), EASE_IN), pillsOut()]);
    navOnBand(true);
    /* 2. the sheet rises, the ticker and blue band on its top edge; the page title waits off screen to the left */
    pageMode(true);
    shell.hidden = false; shell.inert = true; relayout();
    scroller.scrollTop = 0; shade();
    const title = row, off = offPair(title);   // the title (and a case study's back button) slide in together
    park(title, off.left); if (navSlides()) park(nav, off.right);
    const sheet = play(shell, [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], { duration: T.sheet, easing: EASE_OUT });
    /* 3. near the top, the page title slides in from the left and the nav from the right */
    await wait(T.sheet * T.landAt);
    const land = slidePair(title, null, EASE_OUT);
    await finished(sheet); sheet.cancel();
    ui.covered = true;                       // fully covered: the island stops rendering
    await land;
  }
  shell.inert = false;
  ui.covered = true;
  focusTitle();
}

export async function leave(resumeIsland) {
  remember(); shownPath = null;
  shell.inert = true;
  const title = row;
  if (reduce) {
    ui.covered = false; resumeIsland?.();
    pageMode(false); navOnBand(false);
    const a = play(shell, [{ opacity: 1 }, { opacity: 0 }], { duration: T.reduced });
    await Promise.all([finished(a), pillsIn()]);
    shell.hidden = true; a.cancel();
  } else {
    /* the reverse of enter: page title out left + nav out right; the sheet starts dropping as they finish */
    const out = slidePair(title, offPair(title), EASE_IN);
    await wait(T.slide - T.sheet * (1 - T.landAt));   // mirrors the page title landing at 90% of the rise (60ms of overlap)
    ui.covered = false; resumeIsland?.();    // the island runs again under the sheet, from where it stopped
    pageMode(false);
    const sheet = play(shell, [{ transform: "translateY(0)" }, { transform: "translateY(100%)" }], { duration: T.sheet, easing: EASE_IN });
    await out; navOnBand(false);
    /* the landing title and nav wait off screen, the same distance out on either side (measured at rest, so a hero
       still parked from enter() is placed correctly) */
    const off = offPair(hero);
    park(hero, off.left); if (navSlides()) park(nav, off.right);
    await finished(sheet);
    shell.hidden = true; sheet.cancel();
    /* the landing title slides in from the left exactly as the nav does from the right: one call, same moment */
    await Promise.all([slidePair(hero, null, EASE_OUT), pillsIn()]);
  }
  unpark(hero); unpark(nav); unpark(row);
  cleanup?.(); cleanup = null; content.innerHTML = ""; frame.replaceChildren(); setBack(null);
  ui.page = null;
}

/* ---------- page ⇄ page ---------- */
/* the title rolls inside its one-line frame in the band, straight up or down (translateY + opacity, nothing sideways):
   dir 1 = up (old out the top, new in from below), -1 = down */
async function roll(v, dir) {
  const old = pageTitle(), next = titleEl(v);
  const oldH = frame.offsetHeight;
  frame.classList.add("rolling");
  frame.append(next);
  const newH = next.offsetHeight, H = Math.max(oldH, newH);
  const opts = { duration: T.roll, easing: EASE_OUT };
  await Promise.all([
    old && finished(play(old, [{ transform: "translateY(0)", opacity: 1 }, { transform: `translateY(${-dir * H}px)`, opacity: 0 }], opts)),
    finished(play(next, [{ transform: `translateY(${dir * H}px)`, opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], opts)),
    finished(play(frame, [{ height: `${oldH}px` }, { height: `${newH}px` }], opts))
  ]);
  old?.remove(); next.getAnimations().forEach((a) => a.cancel()); frame.getAnimations().forEach((a) => a.cancel());
  frame.classList.remove("rolling");
}

/* the back button's slot opens (0 → its width + the row's gap, the title sliding right by as much) as its arrow fades and
   scales in, or the reverse */
const slot = (open) => finished(play(back, [
  { width: "0px", marginRight: `${-rowVar("--title-gap", 16)}px`, opacity: 0, transform: "scale(.6)" },
  { width: `${rowVar("--back-w", 48)}px`, marginRight: "0px", opacity: 1, transform: "none" }
], { duration: T.slot, easing: EASE_OUT, direction: open ? "normal" : "reverse" }));
const settle = () => back.getAnimations().forEach((a) => a.cancel());

/* page ⇄ page in the band, x and y never at once (no diagonal). Into a case study: the title rolls where it is, then
   the slot opens and pushes it right. Out of one: the slot closes and the title slides back to the gutter, then it
   rolls. Otherwise just the roll */
async function titleSwap(v, from, to) {
  const dir = ORDER[to.name] >= ORDER[from.name] ? 1 : -1;
  const want = to.name === "case", has = back.classList.contains("is-shown");
  if (has && !want) { await slot(false); setBack(to); settle(); }
  await roll(v, dir);
  if (want && !has) { const opened = slot(true); setBack(to); await opened; settle(); }
}

/* the content swaps at once (no crossfade); only the title in the band animates. A case study opens at its top; back
   on Work (Back, or the back button) the page is where it was left, at the card that was clicked */
export async function swap(from, to, { pop = false } = {}) {
  remember();
  const y = pop || (from.name === "case" && to.name === "work") ? scrollMem.get(to.path) || 0 : 0;
  const v = render(to); shownPath = to.path; ui.page = to.name;
  scroller.scrollTop = y; shade();
  if (reduce) { setTitle(v); setBack(to); return focusTitle(); }   // reduced motion: the title swaps at once too
  await titleSwap(v, from, to);
  focusTitle();
}
