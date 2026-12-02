import { NAV } from "../content/site.js";
import { esc } from "./html.js";
import { openContact } from "./contact.js";

/* the glass nav pill, icons only (the name shows in a tooltip on hover/focus): top right, and on phones centred at the bottom. The current page's item is
   selected: one shared highlight glides between items, so switching pages only moves that background. */
const nav = document.getElementById("nav");
nav.innerHTML = `<span class="nav-sel" aria-hidden="true"></span>` + NAV.map((n) => {
  const inner = `<img src="${esc(n.icon)}" width="20" height="20" alt="">`;
  if (n.key === "contact") return `<button type="button" class="nav-item" data-key="contact" aria-label="${esc(n.label)}" data-tip="${esc(n.label)}" aria-haspopup="dialog" aria-expanded="false" aria-controls="contact">${inner}</button>`;
  return `<a class="nav-item" data-key="${esc(n.key)}" href="${esc(n.href)}" aria-label="${esc(n.label)}" data-tip="${esc(n.label)}">${inner}</a>`;
}).join("");
const items = [...nav.querySelectorAll(".nav-item")], sel = nav.querySelector(".nav-sel");
nav.style.setProperty("--nav-n", items.length);   // phones: the pill spans the screen, so nav.css sizes the highlight from the count
nav.querySelector('[data-key="contact"]').addEventListener("click", (e) => openContact(e.currentTarget));
/* a page link clicked with a mouse or a tap lets go of focus, so it can't keep a hover / focus background once the
   highlight moves on (a keyboard press keeps focus where it is) */
nav.addEventListener("click", (e) => { const a = e.target.closest("a.nav-item"); if (a && e.detail > 0) a.blur(); });

/* the one place the selection is set (main.js calls it with the route, as soon as the route changes): exactly one item,
   or none. key: island / work / playground / about / resume, or null for none (not-found page) */
export function setNav(key) {
  const i = items.findIndex((b) => b.dataset.key === key);
  items.forEach((b, j) => (j === i ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
  nav.classList.toggle("has-sel", i >= 0);
  if (i >= 0) sel.style.setProperty("--i", i);   // nav.css places it (item size + gap differ on the landing and in the band)
}
/* the highlight glides only after the first placement (no slide-in on load) */
requestAnimationFrame(() => requestAnimationFrame(() => nav.classList.add("ready")));
