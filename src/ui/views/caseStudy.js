import { esc, media } from "../html.js";
import { reduce } from "../../motion.js";

/* /work/<slug>: the case study template (Figma "Case Study — Mera Monitor", 3133:12546). It only renders the case's data
   (src/content/cases/<case>.js): the cover + about/meta, the chat banner, at a glance + key numbers, then a sticky side
   menu beside the Situation / Task / Action / Result sections. Colours come from the case's theme ([data-case] in page.css).
   The menu follows the section in view (scroll-spy); clicking an item smooth-scrolls there. The chat banner plays once,
   when it scrolls into view. */

/* ---------- pieces ---------- */
const lines = (v) => v.map(esc).join("<br>");
const why = (text, L) => (text ? `<aside class="cs-why"><div class="cs-why-bubble"><span class="cs-sticker">${esc(L.why)}</span><p>${esc(text)}</p></div></aside>` : "");
const label = (text, mod = "") => `<p class="cs-label${mod ? ` cs-label--${mod}` : ""}">${esc(text)}</p>`;
const card = (inner, mod = "") => `<div class="cs-card${mod ? ` cs-card--${mod}` : ""}">${inner}</div>`;
/* a picture at the column's width, scaled down with its own proportions (width / height = the file's pixels) */
const ratio = (m) => (m.width && m.height ? `style="aspect-ratio:${+m.width} / ${+m.height}"` : "");
const fig = (m) => media(m, "cs-img cs-img--fig", ratio(m));
/* an image slot for a file that may not be there yet: shows the label in a dashed box until the image loads (initSlots) */
const slot = (m) => `<div class="ph cs-img cs-img--fig cs-img--slot" ${ratio(m)}><span class="cs-slot-label">${esc(m.label)}</span>` +
  `<img src="${esc(m.image)}" alt="${esc(m.alt)}" loading="lazy" decoding="async"></div>`;

/* the "said no one ever" thread: each message a row with its typing dots and bubble; then dots that stay; then the caption */
const chat = (c) => `<section class="cs-chat" aria-label="${esc(c.label)}">
  ${c.messages.map((m) => `<div class="cs-msg cs-msg--${m.from === "me" ? "me" : "them"}"><span class="cs-typing" aria-hidden="true"><i></i><i></i><i></i></span><p class="cs-bubble">${esc(m.text)}</p></div>`).join("")}
  <div class="cs-msg cs-msg--me cs-msg--tail" aria-hidden="true"><span class="cs-typing"><i></i><i></i><i></i></span></div>
  <p class="cs-chat-caption">${esc(c.caption)}</p>
</section>`;

/* a block's content, by kind */
const KINDS = {
  lead: (b) => `<div class="cs-lead-row"><p class="cs-lead">${esc(b.text)}</p>${media(b.image, "cs-img cs-img--side")}</div>`,
  insights: (b) => `<div class="cs-grid cs-grid--2">${b.items.map((i) => card(`<p class="cs-text">${esc(i.text)}</p><span class="cs-source">${esc(i.source)}</span>`)).join("")}</div>`,
  screens: (b) => `<div class="cs-screens">${b.images.map((m) => media(m, "cs-img cs-img--small")).join("")}</div>`,
  tasks: (b, L) => `<div class="cs-row">${b.items.map((t) => card(`<p class="cs-num">${esc(t.num)}</p><h4 class="cs-card-title">${esc(t.title)}</h4>` +
    `${label(L.goal, "muted")}<p class="cs-text cs-text--body">${esc(t.goal)}</p>${label(L.whyFirst, "note")}<p class="cs-text cs-text--small">${esc(t.whyFirst)}</p>`)).join("")}</div>`,
  image: (b) => media(b.image, "cs-img cs-img--wide"),
  action: (b, L) => `<h3 class="cs-action-title"><span class="cs-num">${esc(b.num)}</span>${esc(b.title)}</h3>${media(b.image, "cs-img cs-img--screen")}
    <div class="cs-row cs-row--action">${card(`${label(L.problem)}<p class="cs-text cs-text--md">${esc(b.problem)}</p>`)}${card(`${label(L.solution)}<p class="cs-text cs-text--md">${esc(b.solution)}</p>`)}${why(b.why, L)}</div>`,
  results: (b) => `<div class="cs-grid cs-grid--2">${b.items.map((r) => card(`<p class="cs-result">${esc(r.value)}</p><p class="cs-text cs-text--body">${esc(r.text)}</p>`)).join("")}</div>`,
  /* size: "lg" = the bigger cards (18 px title and text, 24 px padding) */
  cards: (b) => { const lg = b.size === "lg";
    return `<div class="cs-row${lg ? " cs-row--lg" : ""}">${b.items.map((i) => card(`${label(i.label, lg ? "lg" : "")}<p class="cs-text">${esc(i.text)}</p>`, lg ? "lg" : "")).join("")}</div>`; },
  text: (b) => `<p class="cs-lead">${esc(b.text)}</p>`,
  counts: (b) => `<div class="cs-counts-fig">${fig(b.image)}<ul class="cs-counts">${b.items.map((i) =>
    `<li><span class="cs-count-label">${esc(i.label)}</span><span class="cs-count-value">${esc(i.value)}</span></li>`).join("")}</ul></div>`,
  rings: (b) => `${fig(b.image)}<ul class="cs-rings">${b.items.map((r) =>
    `<li><p class="cs-ring" style="--v:${+r.value}">${+r.value}%</p><p class="cs-ring-text">${esc(r.before)}<strong>${esc(r.bold)}</strong>${esc(r.after)}</p></li>`).join("")}</ul>`,
  figures: (b) => b.images.map((m) => (m.slot ? slot(m) : fig(m))).join(""),
  priorities: (b) => `<div class="cs-priorities">${fig(b.image)}<div class="cs-priorities-text">${b.intro ? `<p>${esc(b.intro)}</p>` : ""}` +
    `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div></div>`,
  testing: (b, L) => `${fig(b.image)}<ul class="cs-testing">${b.items.map((i) => { const t = i.type === "friction" ? "friction" : "improvement";
    return `<li class="cs-test cs-test--${t}"><p>${esc(i.text)}</p><span class="cs-test-tag">${esc(L[t])}</span></li>`; }).join("")}</ul>`,
  /* ARIA tabs: one tab per item, each panel its screens + its why note. Behaviour: initTabs() */
  tabs: (b, L) => { const id = `cs-tabs-${esc(b.id || "screens")}`;
    return `<div class="cs-tabs" data-tabs>
    <div class="cs-tablist" role="tablist" aria-label="${esc(b.title || L.tabs)}">${b.items.map((t, i) =>
      `<button type="button" class="cs-tab" role="tab" id="${id}-tab-${i}" aria-controls="${id}-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(t.label)}</button>`).join("")}</div>
    <div class="cs-tabpanels">${b.items.map((t, i) =>
      `<div class="cs-tabpanel" role="tabpanel" id="${id}-panel-${i}" aria-labelledby="${id}-tab-${i}" tabindex="0"${i ? " hidden" : ""}>${fig(t.image)}${why(t.why, L)}</div>`).join("")}</div>
  </div>`; }
};

/* kinds that draw their own title and why note from the block's data (an action's numbered "01 Onboarding flow" heading,
   its why inside the problem / solution row). block() must not add the plain group heading or a second why for them,
   or every case study shows the title twice */
const OWN_TITLE = new Set(["action"]);

/* a block: [group: title, lead, content] then its why note. tight: true puts the content 24 px under the title instead of 28 */
const block = (b, L) => {
  const own = OWN_TITLE.has(b.kind);
  const group = `<div class="cs-group${b.lead ? " cs-group--lead" : ""}${b.tight ? " cs-group--tight" : ""}">${b.title && !own ? `<h3 class="cs-group-title">${esc(b.title)}</h3>` : ""}` +
    `${b.lead ? `<p class="cs-lead">${esc(b.lead)}</p>` : ""}${KINDS[b.kind](b, L)}</div>`;
  return `<div class="cs-block cs-block--${esc(b.kind)}${b.attach ? " is-attached" : ""}">${group}${own ? "" : why(b.why, L)}</div>`;
};

const section = (s, L) => `<section class="cs-section" id="${esc(s.id)}" aria-labelledby="${esc(s.id)}-h">
  <header class="cs-head"><p class="cs-lap">${esc(s.menu)}</p><h2 class="cs-title" id="${esc(s.id)}-h" tabindex="-1">${esc(s.heading)}</h2></header>
  ${s.blocks.map((b) => block(b, L)).join("")}
</section>`;

/* ---------- behaviour ---------- */
/* the spot in the scroller (from its top) that decides which section is "current" */
const SPY_LINE = 0.3;
/* the chat: ms of typing before each bubble, and the pause after it */
const TYPE_MS = 850, AFTER_MS = 450;

function spyMenu(page, scroller) {
  const links = [...page.querySelectorAll(".cs-menu a")];
  const sections = links.map((a) => page.querySelector(a.getAttribute("href")));
  let active = -1, raf = 0, lockUntil = 0;
  const setActive = (i) => {
    if (i === active) return; active = i;
    links.forEach((a, j) => (j === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    /* the phone pill row scrolls sideways: keep the current pill in view */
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

/* the chat plays once on scroll into view: typing dots, then the bubble pops, for each message; then the tail dots and
   the caption. Reduced motion (or no IntersectionObserver): it's simply shown, finished */
function playChat(page, scroller) {
  const el = page.querySelector(".cs-chat");
  if (!el || reduce || !("IntersectionObserver" in window)) return () => {};
  el.classList.add("is-armed");
  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    let t = 200;
    for (const row of el.querySelectorAll(".cs-msg:not(.cs-msg--tail)")) {
      at(t, () => row.classList.add("is-typing"));
      t += TYPE_MS;
      at(t, () => { row.classList.remove("is-typing"); row.classList.add("is-in"); });
      t += AFTER_MS;
    }
    at(t, () => el.classList.add("is-done"));
  }, { root: scroller, threshold: 0.6 });
  io.observe(el);
  return () => { io.disconnect(); timers.forEach(clearTimeout); };
}

/* tabs (the "tabs" kind): click or arrow keys / Home / End switch the panel (roving tabindex, automatic activation).
   Panels cross-fade: the old one lifts out of the flow and fades out while the new one fades in (200 ms, page.css);
   reduced motion swaps them at once */
const FADE_MS = 200;
function initTabs(page) {
  const stops = [];
  for (const root of page.querySelectorAll("[data-tabs]")) {
    const list = root.querySelector('[role="tablist"]');
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => root.querySelector(`#${CSS.escape(t.getAttribute("aria-controls"))}`));
    const timers = new Map();
    let cur = 0;
    const select = (i, focus) => {
      if (focus) tabs[i].focus();
      if (i === cur) return;
      const from = panels[cur], to = panels[i];
      tabs.forEach((t, j) => { t.setAttribute("aria-selected", String(j === i)); t.tabIndex = j === i ? 0 : -1; });
      clearTimeout(timers.get(to)); to.classList.remove("is-leaving");
      if (reduce) { from.hidden = true; to.hidden = false; }
      else {
        clearTimeout(timers.get(from));
        from.classList.add("is-leaving");
        to.hidden = false; to.classList.add("is-entering"); void to.offsetWidth; to.classList.remove("is-entering");
        timers.set(from, setTimeout(() => { from.hidden = true; from.classList.remove("is-leaving"); }, FADE_MS));
      }
      list.scrollTo?.({ left: tabs[i].offsetLeft - 6, behavior: reduce ? "auto" : "smooth" });   // phones: the bar scrolls sideways
      cur = i;
    };
    const onClick = (e) => { const t = e.target.closest('[role="tab"]'); if (t) select(tabs.indexOf(t), false); };
    const onKey = (e) => {
      const n = tabs.length, i = { ArrowRight: (cur + 1) % n, ArrowLeft: (cur - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (i === undefined) return;
      e.preventDefault(); select(i, true);
    };
    list.addEventListener("click", onClick);
    list.addEventListener("keydown", onKey);
    stops.push(() => { list.removeEventListener("click", onClick); list.removeEventListener("keydown", onKey); timers.forEach(clearTimeout); });
  }
  return () => stops.forEach((f) => f());
}

/* image slots: the label shows until the file loads; a file that isn't there is dropped, leaving the labelled box */
function initSlots(page) {
  for (const img of page.querySelectorAll(".cs-img--slot img")) {
    const box = img.parentElement, ok = () => box.classList.add("is-filled"), missing = () => img.remove();
    if (img.complete) (img.naturalWidth ? ok : missing)();
    else { img.addEventListener("load", ok, { once: true }); img.addEventListener("error", missing, { once: true }); }
  }
}

function mount(page, scroller) {
  /* the header (outside the page content) takes the case's theme too: page.css recolours the band and ticker */
  const shell = scroller.parentElement, theme = page.querySelector("[data-case]")?.dataset.case;
  if (theme) shell.dataset.case = theme;
  initSlots(page);
  const stops = [spyMenu(page, scroller), playChat(page, scroller), initTabs(page)];
  return () => { stops.forEach((f) => f()); delete shell.dataset.case; };
}

export default (c) => {
  const L = c.labels;
  return {
    title: c.title,
    bg: c.bg || "#FFFFFF",   // the page colour behind the content: the case's --c-bg (the case file repeats it as bg)
    html: `<div class="cs" data-case="${esc(c.theme)}">
  <section class="cs-intro" aria-label="Overview">
    ${media(c.hero, "case-hero")}
    <div class="cs-meta">
      <div class="cs-about"><h2>${esc(c.about.title)}</h2><p>${esc(c.about.text)}</p></div>
      ${c.meta.map((m) => `<div class="cs-meta-item"><h3>${esc(m.label)}</h3><p>${lines(m.value)}</p></div>`).join("")}
    </div>
  </section>
  ${c.chat ? chat(c.chat) : ""}
  <section class="cs-glance" aria-label="${esc(L.glance)}">
    <div class="cs-row">${c.glance.map((g) => `<div class="cs-card cs-card--outline">${label(g.label)}<p class="cs-text">${esc(g.text)}</p></div>`).join("")}</div>
    <dl class="cs-numbers">${c.numbers.map((n) => `<div class="cs-number"><dt>${esc(n.label)}</dt><dd>${esc(n.value)}</dd></div>`).join("")}</dl>
  </section>
  <div class="cs-body">
    <nav class="cs-menu" aria-label="${esc(L.menu)}">${c.sections.map((s) => `<a href="#${esc(s.id)}">${esc(s.menu)}</a>`).join("")}</nav>
    <div class="cs-content">${c.sections.map((s) => section(s, L)).join("")}</div>
  </div>
</div>`,
    mount
  };
};
