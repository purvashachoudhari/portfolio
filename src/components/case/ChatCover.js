import { esc } from "../../ui/html.js";
import { chatBubbles, chatThread } from "./ChatBubbles.js";
import { coverLoop } from "./coverLoop.js";
import "./ChatCover.css";

/* ChatCover: Mera's cover (Figma "cover", 3261:14631): the laptop on the tint with the chat thread above it
   (ChatBubbles.js), used by the case page's cover (mode "hero") and its Work card (mode "card"). Both draw the same
   1440 × 900 stage, scaled to their box.
     hero: the thread loops from the moment the page opens.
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

/* starts every chat cover in a page (the case cover, the Work card) on the shared controller (coverLoop.js); returns
   the cleanup */
export function initChatCovers(page) {
  const stops = [...page.querySelectorAll(".chat-cover")].map((root) =>
    coverLoop(root, chatThread(root.querySelector(".chat")), { hero: root.classList.contains("chat-cover--hero") }));
  return () => stops.forEach((f) => f());
}
