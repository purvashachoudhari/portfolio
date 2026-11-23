import { SECTIONS } from "../content/sections.js";
import { $ } from "../utils.js";
import { hasPage, openPage, closePage } from "./pages.js";
import { ui } from "../state.js";

/* the section dialog */
export const sheet = $("sheet");
/* the bottom-left section nav: the selected button (aria-pressed) is the open dialog, else the open page, else Island */
const navBtns = [...document.querySelectorAll(".sections button")];
let dialogKey = null, pageKey = null;
const markOpen = (key) => { dialogKey = key; updateNav(); };
function updateNav() {
  const sel = dialogKey || pageKey || "island";
  navBtns.forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.open || b.dataset.nav) === sel)));
}
window.addEventListener("pagechange", (e) => { pageKey = e.detail.key; updateNav(); });
/* Island: back from a page (the reverse transition, the run resumes where it was), or just close a dialog */
document.querySelector('.sections [data-nav="island"]').addEventListener("click", () => {
  if (sheet.open) sheet.close();
  if (ui.page) closePage();
});
export function openSection(key, from) {
  /* sections with a full page (Work) open it with the runner transition instead of the dialog */
  if (hasPage(key)) { if (sheet.open) sheet.close(); return openPage(key, from); }
  const s = SECTIONS[key]; if (!s) return;
  markOpen(key);
  $("sheetKick").textContent = s.kick; $("sheetTitle").textContent = s.title; $("sheetBody").innerHTML = s.html;
  sheet.hidden = false;
  if (!sheet.open) sheet.showModal();
}
$("closeSheet").addEventListener("click", () => sheet.close());
sheet.addEventListener("close", () => markOpen(null));
sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => openSection(b.dataset.open, b)));
