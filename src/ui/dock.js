import { $ } from "../utils.js";
import { toggleSound } from "../audio/sound.js";

/* the top-right dock: sound + night toggles (the section buttons at the bottom are wired in sheet.js) */
export function initDock({ onNight }) {
  $("soundBtn").addEventListener("click", () => {
    $("soundBtn").setAttribute("aria-pressed", toggleSound());
  });
  $("nightBtn").addEventListener("click", () => $("nightBtn").setAttribute("aria-pressed", onNight()));
}
