import { esc } from "../html.js";
import { reduce } from "../../motion.js";
import { pinScene } from "../../components/case/pinScene.js";

/* CaseTabs: ARIA tabs. items: [{ label, panel }]; panel is drawn by renderPanel(panel). An item without a panel yet is a
   disabled tab (aria-disabled, muted, skipped by clicks and arrow keys), so adding a panel later is only content.
   The first item with a panel starts selected. A green pill sits behind the selected tab and slides to the next one.
   scroll: true wraps the tabs in a scroll scene (.cs-tabs-pin): on wide screens they pin under the page header and the
   page's scroll steps through the tabs, one per step (pinScene.js), then a short hold and the page carries on. */
export function caseTabs({ id, title, items, scroll }, renderPanel) {
  const key = `cs-tabs-${esc(id)}`, first = items.findIndex((t) => t.panel);
  const tab = (t, i) => (t.panel
    ? `<button type="button" class="cs-tab" role="tab" id="${key}-tab-${i}" aria-controls="${key}-panel-${i}" aria-selected="${i === first}" tabindex="${i === first ? 0 : -1}">${esc(t.label)}</button>`
    : `<button type="button" class="cs-tab" role="tab" id="${key}-tab-${i}" aria-selected="false" aria-disabled="true" tabindex="-1">${esc(t.label)}</button>`);
  const panel = (t, i) => (t.panel
    ? `<div class="cs-tabpanel" role="tabpanel" id="${key}-panel-${i}" aria-labelledby="${key}-tab-${i}" tabindex="0"${i === first ? "" : " hidden"}>${renderPanel(t.panel)}</div>`
    : "");
  const tabs = `<div class="cs-tabs" data-tabs>
    <div class="cs-tablist" role="tablist" aria-label="${esc(title)}"><span class="cs-tab-pill" aria-hidden="true"></span>${items.map(tab).join("")}</div>
    <div class="cs-tabpanels">${items.map(panel).join("")}</div>
  </div>`;
  return scroll ? `<div class="cs-tabs-pin" data-scroll-tabs>${tabs}</div>` : tabs;
}

/* click or arrow keys / Home / End switch the panel (roving tabindex, automatic activation). Panels cross-fade: the old one
   lifts out of the flow and fades out while the new one fades in (250 ms, page.css); reduced motion swaps them at once.
   A scroll scene (scroll: true) pins only where the page is wider than a phone and motion is allowed; there a click or
   a key also scrolls the page to that tab's step, so the scroll and the tabs never disagree. */
const FADE_MS = 250;
const wide = matchMedia("(min-width: 769px)");

function initOne(root, scroller) {
  const list = root.querySelector('[role="tablist"]'), pill = list.querySelector(".cs-tab-pill");
  const tabs = [...list.querySelectorAll('[role="tab"]:not([aria-disabled="true"])')];
  const panels = tabs.map((t) => root.querySelector(`#${CSS.escape(t.getAttribute("aria-controls"))}`));
  const timers = new Map();
  let cur = Math.max(0, tabs.findIndex((t) => t.getAttribute("aria-selected") === "true")), scene = null;

  const placePill = () => { const t = tabs[cur]; if (!t) return; pill.style.width = `${t.offsetWidth}px`; pill.style.transform = `translateX(${t.offsetLeft}px)`; };
  const select = (i, focus) => {
    if (focus) tabs[i].focus({ preventScroll: true });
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
    cur = i;
    placePill();
    if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: tabs[i].offsetLeft - 6, behavior: reduce ? "auto" : "smooth" });   // phones: the bar scrolls sideways
  };
  /* a user's choice: select it, and in a scroll scene move the page to its step */
  const choose = (i, focus) => { select(i, focus); scene?.scrollToStep(i); };
  const onClick = (e) => { const t = e.target.closest('[role="tab"]'); if (tabs.includes(t)) choose(tabs.indexOf(t), false); };
  const onKey = (e) => {
    const n = tabs.length, i = { ArrowRight: (cur + 1) % n, ArrowLeft: (cur - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (i === undefined || !n) return;
    e.preventDefault(); choose(i, true);
  };

  /* the scroll scene: on while wide (and motion is allowed), off on phones */
  const pin = root.closest("[data-scroll-tabs]");
  const syncScene = () => {
    const on = !!pin && !reduce && wide.matches && "IntersectionObserver" in window;
    if (on && !scene) scene = pinScene(pin, scroller, { stick: root, steps: tabs.length, hold: 0.5, pinAt: "top",
      onProgress: (p) => select(Math.min(tabs.length - 1, Math.floor(p)), false) });
    else if (!on && scene) { scene.stop(); scene = null; }
  };
  const ro = new ResizeObserver(() => { placePill(); scene?.measure(); });
  ro.observe(list); ro.observe(scroller);

  list.addEventListener("click", onClick);
  list.addEventListener("keydown", onKey);
  wide.addEventListener("change", syncScene);
  placePill(); list.classList.add("has-pill");
  syncScene();
  return () => {
    list.removeEventListener("click", onClick); list.removeEventListener("keydown", onKey); wide.removeEventListener("change", syncScene);
    ro.disconnect(); timers.forEach(clearTimeout); scene?.stop();
  };
}

export function initTabs(page, scroller) {
  const stops = [...page.querySelectorAll("[data-tabs]")].map((root) => initOne(root, scroller));
  return () => stops.forEach((f) => f());
}
