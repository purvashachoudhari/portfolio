import { STORY } from "../content/story.js";
import { ui } from "../state.js";
import { esc } from "./html.js";
import { reduce } from "../motion.js";

/* the story pop-up (landing only): the round (i) button bottom left opens a glass card just above it.
   Not modal: the island stays usable around it, and a click outside does NOT close it. Only the button (now an X)
   or Esc closes it. Focus moves into the card on open and back to the button on close. Copy: src/content/story.js */
const btn = document.getElementById("storyBtn");
const panel = document.getElementById("story");
/* placeholder copy: the button stays hidden until the paragraphs are real */
if (STORY.paragraphs.some((p) => /lorem ipsum|sed ut perspiciatis/i.test(p))) btn.style.display = "none";
panel.innerHTML = `<h2 class="story-title" id="storyTitle">${esc(STORY.title)}</h2>${STORY.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}`;

const LABEL = { closed: "Why a running track?", open: "Close story" };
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
}

btn.addEventListener("click", () => (isOpen() ? closeStory() : open()));
/* Esc closes it, unless the Contact pop-up is on top (that one takes the Esc) */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !isOpen() || ui.modal) return;
  e.preventDefault();
  closeStory({ returnFocus: true });
  btn.focus({ preventScroll: true });
});
