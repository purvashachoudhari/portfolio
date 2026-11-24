import { CONTACT } from "../content/site.js";
import { ui } from "../state.js";
import { esc } from "./html.js";
import { reduce } from "../motion.js";

/* the Contact pop-up: a small glass card under the nav. Esc or a click outside closes it; Tab stays inside it;
   focus goes back to whatever opened it. */
const dlg = document.getElementById("contact");
dlg.innerHTML = `<div class="contact-card">
  <p class="contact-title" id="contactTitle">${esc(CONTACT.title)}</p>
  <ul class="contact-list">${CONTACT.links.map((l) => `<li><a href="${esc(l.href)}"${l.href.startsWith("mailto:") ? "" : ` target="_blank" rel="noopener"`}><span class="contact-label">${esc(l.label)}</span><span class="contact-value">${esc(l.value)}</span><span class="contact-arrow" aria-hidden="true">↗</span></a></li>`).join("")}</ul>
</div>`;
dlg.setAttribute("aria-labelledby", "contactTitle");

let opener = null;
export function openContact(from) {
  if (dlg.open) return;
  opener = from || document.activeElement;
  dlg.showModal(); ui.modal = true;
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
