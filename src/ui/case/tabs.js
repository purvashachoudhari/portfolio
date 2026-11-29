import { esc } from "../html.js";
import { reduce } from "../../motion.js";

/* CaseTabs: ARIA tabs. items: [{ label, panel }]; panel is drawn by renderPanel(panel). An item without a panel yet is a
   disabled tab (aria-disabled, muted, skipped by clicks and arrow keys), so adding a panel later is only content.
   The first item with a panel starts selected. */
export function caseTabs({ id, title, items }, renderPanel) {
  const key = `cs-tabs-${esc(id)}`, first = items.findIndex((t) => t.panel);
  const tab = (t, i) => (t.panel
    ? `<button type="button" class="cs-tab" role="tab" id="${key}-tab-${i}" aria-controls="${key}-panel-${i}" aria-selected="${i === first}" tabindex="${i === first ? 0 : -1}">${esc(t.label)}</button>`
    : `<button type="button" class="cs-tab" role="tab" id="${key}-tab-${i}" aria-selected="false" aria-disabled="true" tabindex="-1">${esc(t.label)}</button>`);
  const panel = (t, i) => (t.panel
    ? `<div class="cs-tabpanel" role="tabpanel" id="${key}-panel-${i}" aria-labelledby="${key}-tab-${i}" tabindex="0"${i === first ? "" : " hidden"}>${renderPanel(t.panel)}</div>`
    : "");
  return `<div class="cs-tabs" data-tabs>
    <div class="cs-tablist" role="tablist" aria-label="${esc(title)}">${items.map(tab).join("")}</div>
    <div class="cs-tabpanels">${items.map(panel).join("")}</div>
  </div>`;
}

/* click or arrow keys / Home / End switch the panel (roving tabindex, automatic activation). Panels cross-fade: the old one
   lifts out of the flow and fades out while the new one fades in (200 ms, page.css); reduced motion swaps them at once */
const FADE_MS = 200;
export function initTabs(page) {
  const stops = [];
  for (const root of page.querySelectorAll("[data-tabs]")) {
    const list = root.querySelector('[role="tablist"]');
    const tabs = [...list.querySelectorAll('[role="tab"]:not([aria-disabled="true"])')];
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
    const onClick = (e) => { const t = e.target.closest('[role="tab"]'); if (tabs.includes(t)) select(tabs.indexOf(t), false); };
    const onKey = (e) => {
      const n = tabs.length, i = { ArrowRight: (cur + 1) % n, ArrowLeft: (cur - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (i === undefined || !n) return;
      e.preventDefault(); select(i, true);
    };
    list.addEventListener("click", onClick);
    list.addEventListener("keydown", onKey);
    stops.push(() => { list.removeEventListener("click", onClick); list.removeEventListener("keydown", onKey); timers.forEach(clearTimeout); });
  }
  return () => stops.forEach((f) => f());
}
