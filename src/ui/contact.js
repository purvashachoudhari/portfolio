import { CONTACT, CONTACT_LINKS, GA4_ID, isSet } from "../content/site.js";
import { ui } from "../state.js";
import { esc, arrowNE } from "./html.js";
import { reduce } from "../motion.js";

/* the Contact pop-up: a small glass card under the nav. Esc or a click outside closes it; Tab stays inside it;
   focus goes back to whatever opened it. */
const dlg = document.getElementById("contact");
dlg.innerHTML = `<div class="contact-card glass-dark">
  <p class="contact-title" id="contactTitle">${esc(CONTACT.title)}</p>
  <ul class="contact-list">${CONTACT_LINKS.map((l) => `<li><a href="${esc(l.href)}" aria-label="${esc(l.ariaLabel)}"${l.external ? ` target="_blank" rel="noopener noreferrer"` : ""}><span class="contact-label">${esc(l.label)}</span>${arrowNE("contact-arrow")}</a></li>`).join("")}</ul>
  ${isSet(GA4_ID) ? `<p class="contact-note">${esc(CONTACT.analytics)}</p>` : ""}
</div>`;
dlg.setAttribute("aria-labelledby", "contactTitle");

/* it opens GAP px from the nav pill, its right edge on the pill's (measured, so it follows the pill wherever it sits: the
   landing, centred in an inner page's blue band, or at the bottom on phones, where it opens above it instead of under
   it), and at least GAP px inside the viewport */
const nav = document.getElementById("nav"), GAP = 8;
function place() {
  if (!nav) return;
  const r = nav.getBoundingClientRect(), w = window.innerWidth, h = window.innerHeight;
  dlg.style.top = r.top > h / 2 ? `${Math.max(GAP, r.top - GAP - dlg.offsetHeight)}px` : `${Math.max(GAP, r.bottom + GAP)}px`;
  dlg.style.right = `${Math.min(Math.max(GAP, w - r.right), Math.max(GAP, w - GAP - dlg.offsetWidth))}px`;
}
window.addEventListener("resize", () => { if (dlg.open) place(); });

let opener = null;
export function openContact(from) {
  if (dlg.open) return;
  opener = from || document.activeElement;
  dlg.showModal(); ui.modal = true;
  place();
  opener?.setAttribute?.("aria-expanded", "true");
  dlg.querySelector("a")?.focus();
  if (!reduce) dlg.animate([{ opacity: 0, transform: "translateY(-6px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 180, easing: "cubic-bezier(.22,1,.36,1)" });
  else dlg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
}
dlg.addEventListener("close", () => {
  ui.modal = false;
  opener?.setAttribute?.("aria-expanded", "false");
  opener?.focus?.({ preventScroll: true }); opener = null;
});
/* the card fills the dialog box, so a click that lands on the dialog itself is on the backdrop: outside */
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
/* focus trap: Tab / Shift+Tab wrap around the links */
dlg.addEventListener("keydown", (e) => {
  if (e.key !== "Tab") return;
  const f = [...dlg.querySelectorAll("a[href], button")];
  const i = f.indexOf(document.activeElement);
  if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
});
