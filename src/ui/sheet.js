import { SECTIONS } from "../content/sections.js";
import { $ } from "../utils.js";

/* the section dialog */
export const sheet = $("sheet");
export function openSection(key) {
  const s = SECTIONS[key]; if (!s) return;
  $("sheetKick").textContent = s.kick; $("sheetTitle").textContent = s.title; $("sheetBody").innerHTML = s.html;
  sheet.hidden = false;
  if (!sheet.open) sheet.showModal();
}
$("closeSheet").addEventListener("click", () => sheet.close());
sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => openSection(b.dataset.open)));
