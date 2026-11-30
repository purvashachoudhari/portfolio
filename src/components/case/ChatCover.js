import { esc } from "../../ui/html.js";
import { chatBubbles, chatThread } from "./ChatBubbles.js";
import "./ChatCover.css";

/* ChatCover: Mera's cover (Figma "cover", 3261:14631): the laptop on the tint with the chat thread above it
   (ChatBubbles.js), used by the case page's cover (mode "hero") and its Work card (mode "card"). Both draw the same
   1440 × 900 stage, so the card ⇄ cover morph (src/ui/shell.js) reads as one picture growing.
     hero: the thread loops from the moment the page opens (from the step the card was showing when it was clicked,
           so the morph into the cover carries straight on).
     card: idle (the first typing dots, bouncing); while the card is hovered (a mouse or trackpad) or focused (the
           keyboard) the thread loops, and fades back to the dots when that ends. Touch screens: just the dots; a tap
           opens the case.
   Reduced motion: no playing (ChatBubbles.js): the cover shows the finished exchange, the card still dots.
   hero: { image, alt, width, height, chat: { label, messages, caption } }. attrs: extra attributes for the root. */
export const chatCover = (h, mode, attrs = "") => {
  const hero = mode === "hero";
  return `<div class="chat-cover chat-cover--${mode} ${hero ? "case-hero" : "card-img"}" role="img" aria-label="${esc(h.chat.label)}"${attrs ? ` ${attrs}` : ""}>
    <div class="chat-cover-stage" aria-hidden="true">
      <img class="chat-cover-art" src="${esc(h.image)}" alt="" width="${+h.width}" height="${+h.height}" decoding="async">
      ${chatBubbles(h.chat, { mode: hero ? "loop" : "idle" })}
    </div>
  </div>`;
};

let carried = 0;   // the step the card was on when it was clicked, for the cover to carry on from

const pointer = matchMedia("(hover: hover) and (pointer: fine)");   // a mouse or trackpad: the card plays on hover

function playCover(root) {
  const thread = chatThread(root.querySelector(".chat"));
  if (root.classList.contains("chat-cover--hero")) { thread.loop(carried); carried = 0; return thread.stop; }
  /* the whole card (its link) is the hover / focus target. The check is made on each hover, so it follows a change of
     device (a tablet gaining a trackpad) */
  const target = root.closest("a") || root, hand = () => { carried = thread.step(); };
  const on = (e) => { if (pointer.matches || e.type === "focusin") thread.loop(); }, off = () => thread.idle();
  const pairs = [["pointerenter", on], ["pointerleave", off], ["focusin", on], ["focusout", off], ["click", hand]];
  pairs.forEach(([n, f]) => target.addEventListener(n, f));
  return () => { thread.stop(); pairs.forEach(([n, f]) => target.removeEventListener(n, f)); };
}

/* starts every chat cover in a page (the case cover, the Work card); returns the cleanup */
export function initChatCovers(page) {
  const stops = [...page.querySelectorAll(".chat-cover")].map(playCover);
  return () => stops.forEach((f) => f());
}
