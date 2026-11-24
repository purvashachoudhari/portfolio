import { NAV } from "../content/site.js";
import { esc } from "./html.js";
import { openContact } from "./contact.js";

/* the top-right glass nav pill (icons only; the name shows in a tooltip on hover/focus); on phones a bottom tab bar with labels. The current page's item is
   selected: one shared highlight glides between items, so switching pages only moves that background. */
const nav = document.getElementById("nav");
const GAP = 5.7, SIZE = 40;   // Figma: 40px items, 5.7px apart
nav.innerHTML = `<span class="nav-sel" aria-hidden="true"></span>` + NAV.map((n) => {
  const inner = `<img src="${esc(n.icon)}" width="20" height="20" alt=""><span class="nav-label" aria-hidden="true">${esc(n.label)}</span>`;   // the label shows on the phone tab bar
  if (n.key === "contact") return `<button type="button" class="nav-item" data-key="contact" aria-label="${esc(n.label)}" data-tip="${esc(n.label)}" aria-haspopup="dialog" aria-expanded="false" aria-controls="contact">${inner}</button>`;
  if (n.key === "resume") return `<a class="nav-item" data-key="resume" href="${esc(n.href)}" target="_blank" rel="noopener" aria-label="${esc(n.label)} (PDF, opens in a new tab)" data-tip="${esc(n.label)}">${inner}</a>`;
  return `<a class="nav-item" data-key="${esc(n.key)}" href="${esc(n.href)}" aria-label="${esc(n.label)}" data-tip="${esc(n.label)}">${inner}</a>`;
}).join("");
const items = [...nav.querySelectorAll(".nav-item")], sel = nav.querySelector(".nav-sel");
nav.querySelector('[data-key="contact"]').addEventListener("click", (e) => openContact(e.currentTarget));

/* key: island / work / ar / about, or null for none (not-found page) */
export function setNav(key) {
  const i = items.findIndex((b) => b.dataset.key === key);
  items.forEach((b, j) => (j === i ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
  nav.classList.toggle("has-sel", i >= 0);
  if (i >= 0) sel.style.transform = `translateX(${i * (SIZE + GAP)}px)`;
}
/* the highlight glides only after the first placement (no slide-in on load) */
requestAnimationFrame(() => requestAnimationFrame(() => nav.classList.add("ready")));
