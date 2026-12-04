import { STORY } from "../content/story.js";
import { ui } from "../state.js";
import { esc } from "./html.js";
import { reduce } from "../motion.js";
import { slideOut, slideIn, isOut } from "./pillSlide.js";
import { track } from "../analytics.js";

/* the story pop-up (landing only): the round (i) button bottom left opens a glass card just above it.
   Not modal. It closes with the button (now an ×), a click or tap anywhere outside it, or Esc. Focus moves into the card
   on open and back to the button on close. On phones the Feedback tab and the comment pill slide out while it's open and
   back in when it closes (THE pill slide, src/ui/pillSlide.js). Copy: src/content/story.js */
const btn = document.getElementById("storyBtn");
const panel = document.getElementById("story");
panel.innerHTML = `<h2 class="story-title" id="storyTitle">${esc(STORY.title)}</h2>${STORY.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}`;

const LABEL = { closed: STORY.title, open: "Close story" };
const phone = window.matchMedia("(max-width:768px)");
const besides = () => [...document.querySelectorAll(".fb-tab, .run-comment.is-on")];
let anim = null;

const isOpen = () => btn.getAttribute("aria-expanded") === "true";

function open() {
  if (isOpen()) return;
  anim?.cancel();
  panel.hidden = false;
  panel.scrollTop = 0;
  btn.setAttribute("aria-expanded", "true");
  btn.setAttribute("aria-label", LABEL.open);
  panel.focus({ preventScroll: true });
  anim = panel.animate(reduce ? [{ opacity: 0 }, { opacity: 1 }]
    : [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 250, easing: "cubic-bezier(.22,1,.36,1)" });
  if (phone.matches) slideOut(besides());
  track("info_panel_open");
}

/* returnFocus: false when the button itself is about to disappear (leaving the island) */
export function closeStory({ returnFocus = true } = {}) {
  if (!isOpen()) return;
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", LABEL.closed);
  if (returnFocus && panel.contains(document.activeElement)) btn.focus({ preventScroll: true });
  anim?.cancel();
  anim = panel.animate(reduce ? [{ opacity: 1 }, { opacity: 0 }]
    : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(8px)" }], { duration: reduce ? 150 : 200, easing: "ease-in" });
  anim.onfinish = () => { panel.hidden = true; anim = null; };
  slideIn([...document.querySelectorAll(".fb-tab, .run-comment")].filter(isOut));
}

btn.addEventListener("click", () => (isOpen() ? closeStory() : open()));
/* a click or tap anywhere outside the card (and its button) closes it */
document.addEventListener("pointerdown", (e) => {
  if (isOpen() && !ui.modal && !panel.contains(e.target) && !btn.contains(e.target)) closeStory({ returnFocus: false });
});
/* Esc closes it, unless the Contact pop-up is on top (that one takes the Esc) */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !isOpen() || ui.modal) return;
  e.preventDefault();
  closeStory({ returnFocus: true });
  btn.focus({ preventScroll: true });
});
