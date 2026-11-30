import { TICKER, NOT_FOUND, SITE_NAME } from "../content/site.js";
import { CASES } from "../content/cases/index.js";
import { ui } from "../state.js";
import { reduce, EASE_OUT, EASE_IN, EASE_BACK, T } from "../motion.js";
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
     swap(from, to)  page → page: the title rolls straight up or down in its one-line frame (up when moving right in the nav,
                     down when moving left); the content crossfades; the nav stays put (only its highlight glides).
                     Into / out of a case study, the round back button's slot opens before the roll (then the arrow pops
                     in) or closes after the arrow fades (then the roll), so the title never moves sideways while it rolls.
                     Work card ⇄ case cover: only the cover travels (450 ms out of the card, 300 ms back into it, the
                     Work page at its old scroll first); the rest of each page fades out before and in after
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
/* views with keep: true (Work) build the same markup every time: it's parsed once and copied after that, so coming back
   to them is instant */
const parsed = new Map();
function fill(route, v) {
  if (!v.keep) { content.innerHTML = v.html; return; }
  let t = parsed.get(route.name);
  if (!t) { t = document.createElement("template"); t.innerHTML = v.html; parsed.set(route.name, t); }
  content.replaceChildren(t.content.cloneNode(true));
}
/* the page's content (the title is set separately, so it can roll) */
function render(route) {
  cleanup?.(); cleanup = null;
  const v = VIEWS[route.name](route);
  page.dataset.view = route.name;
  fill(route, v);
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
/* show / hide it for a route, at once (page loads, island ⇄ page, reduced motion); page ⇄ page animates it in titleSwap */
const BACK_W = 48, ROW_GAP = 16;
function setBack(route) {
  const want = route?.name === "case";
  if (want && !back.isConnected) row.prepend(back);
  if (!want) back.remove();
}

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
/* the image that carries over between the Work grid and a case study */
function sharedEl(route, slug) {
  if (route.name === "case") return content.querySelector(".case-hero");
  if (route.name === "work") return content.querySelector(`.card-img[data-slug="${CSS.escape(slug)}"]`);
  return null;
}
/* everything in `root` except `keep` and the elements that contain it (those fade; `keep` morphs instead) */
function allBut(root, keep) {
  if (!keep) return [root];
  const out = [];
  for (let n = keep; n && n !== root; n = n.parentElement) for (const s of n.parentElement.children) if (s !== n) out.push(s);
  return out;
}

/* the shared cover flies from where it was (from: its rect and corner radius) to its place on the new page: the element
   itself (so what plays in it, the chat cover's loop or the ETC video, carries on), lifted over the page under the
   header and resized (not scaled) frame by frame from one box to the other, so what's inside keeps its proportions and
   places (a cover's laptop and bubbles just get bigger). Its corners ease between the two radii. A placeholder of its
   final size holds its place in the layout meanwhile. delay: it waits at from until then */
function fly(el, from, { duration, easing, delay = 0 }) {
  const s = shell.getBoundingClientRect(), to = el.getBoundingClientRect(), radius = getComputedStyle(el).borderRadius;
  const hold = document.createElement("div");
  hold.style.cssText = `flex:none;width:${to.width}px;height:${to.height}px`;
  el.before(hold);
  el.classList.add("is-flying");
  const box = (r, br) => ({ left: `${r.left - s.left}px`, top: `${r.top - s.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: br });
  const a = play(el, [box(from.rect, from.radius), box(to, radius)], { duration, easing, delay });
  return finished(a).then(() => { a.cancel(); el.classList.remove("is-flying"); hold.remove(); });
}

/* the old content moves into a fixed layer, exactly where it was on screen, and fades out over the new one */
function ghostOf(el) {
  /* the layer starts under the sticky header, so the old content never fades over it */
  const s = shell.getBoundingClientRect(), top = head.getBoundingClientRect().bottom, r = el.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "page-ghost"; layer.setAttribute("aria-hidden", "true"); layer.inert = true;
  layer.style.top = `${top - s.top}px`;
  const box = document.createElement("div");
  box.className = "page"; box.dataset.view = page.dataset.view;   // keeps the page-specific layout rules
  box.style.cssText = `left:${r.left - s.left}px;top:${r.top - top}px;width:${r.width}px`;
  box.append(el); layer.append(box); shell.append(layer);
  return layer;
}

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

/* the back button's slot opens / closes (the title glides sideways only here, never while it rolls), and the arrow
   in it pops in / fades out */
const slot = (open) => finished(play(back, [{ width: "0px", marginRight: `${-ROW_GAP}px` }, { width: `${BACK_W}px`, marginRight: "0px" }],
  { duration: T.slot, easing: EASE_OUT, direction: open ? "normal" : "reverse" }));
const arrow = (show, delay = 0) => finished(play(back, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "none" }],
  { duration: T.slot, easing: EASE_OUT, delay, direction: show ? "normal" : "reverse" }));
const settle = () => back.getAnimations().forEach((a) => a.cancel());

/* page ⇄ page in the band. Into a case study: the slot opens (arrow hidden), the title rolls, then the arrow pops in.
   Out of one: the arrow fades, the slot closes, then the title rolls. Otherwise just the roll */
async function titleSwap(v, from, to) {
  const dir = ORDER[to.name] >= ORDER[from.name] ? 1 : -1;
  const want = to.name === "case", has = back.isConnected;
  if (has && !want) {
    await arrow(false); settle(); back.style.opacity = "0";
    await slot(false); back.remove(); settle(); back.style.opacity = "";
  } else if (want && !has) {
    back.style.opacity = "0"; row.prepend(back);
    await slot(true); settle();
  }
  await roll(v, dir);
  if (want && !has) { const shown = arrow(true, T.arrowAfter); back.style.opacity = ""; await shown; settle(); }
}

export async function swap(from, to, { pop = false } = {}) {
  remember();
  const y = pop ? scrollMem.get(to.path) || 0 : 0;

  if (reduce) {   // reduced motion: straight there
    const v = render(to); setTitle(v); setBack(to); shownPath = to.path; ui.page = to.name; scroller.scrollTop = y; shade();
    return focusTitle();
  }

  /* the work card ⇄ case cover pair, if this is that kind of move; back = cover → card */
  const slug = from.name === "case" && to.name === "work" ? from.slug : from.name === "work" && to.name === "case" ? to.slug : null;
  const backToCard = slug && from.name === "case";
  const oldShared = slug && sharedEl(from, slug);
  const a = oldShared && { rect: oldShared.getBoundingClientRect(), radius: getComputedStyle(oldShared).borderRadius };

  /* old content → a fading ghost; a fresh content box takes its place */
  const oldContent = content;
  content = document.createElement("div"); content.className = "page-content";
  oldContent.before(content);
  const ghost = ghostOf(oldContent);
  if (oldShared) oldShared.style.visibility = "hidden";

  /* the page and its scroll are in place before anything is measured, so the cover flies into where the card really is */
  const v = render(to); shownPath = to.path; ui.page = to.name;
  scroller.scrollTop = y; shade();
  const newShared = slug && sharedEl(to, slug);
  const fadeIn = allBut(content, newShared);
  const fade = (el, from, to, o) => finished(play(el, [{ opacity: from }, { opacity: to }], { easing: "ease", ...o }));
  const jobs = [titleSwap(v, from, to)];
  if (newShared && a) {
    /* only the cover travels. Into the case: the Work page around the card fades quickly while the cover flies, then
       the case page fades in under it. Back: the case page fades off the cover, then the cover flies into the card,
       then the Work page fades in around it */
    const [flight, rest] = backToCard
      ? [{ duration: T.back, easing: EASE_BACK, delay: T.leave }, { duration: T.leave, delay: T.leave + T.back }]
      : [{ duration: T.shared, easing: "ease-in-out" }, { duration: T.swap, delay: T.shared }];
    jobs.push(fly(newShared, a, flight), fade(ghost, 1, 0, { duration: T.leave }), ...fadeIn.map((el) => fade(el, 0, 1, rest)));
  } else {
    jobs.push(fade(ghost, 1, 0, { duration: T.swap }), ...fadeIn.map((el) => fade(el, 0, 1, { duration: T.swap })));
  }
  await Promise.all(jobs);
  ghost.remove();
  fadeIn.forEach((el) => el.getAnimations().forEach((x) => x.cancel()));
  focusTitle();
}
