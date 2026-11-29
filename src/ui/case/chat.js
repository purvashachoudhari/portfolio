import { esc } from "../html.js";
import { reduce } from "../../motion.js";

/* CaseChat (Mera's "said no one ever" banner): each message a row with its typing dots and bubble; then dots that stay;
   then the caption */
export const caseChat = (c) => `<section class="cs-chat" aria-label="${esc(c.label)}">
  ${c.messages.map((m) => `<div class="cs-msg cs-msg--${m.from === "me" ? "me" : "them"}"><span class="cs-typing" aria-hidden="true"><i></i><i></i><i></i></span><p class="cs-bubble">${esc(m.text)}</p></div>`).join("")}
  <div class="cs-msg cs-msg--me cs-msg--tail" aria-hidden="true"><span class="cs-typing"><i></i><i></i><i></i></span></div>
  <p class="cs-chat-caption">${esc(c.caption)}</p>
</section>`;

/* ms of typing before each bubble, and the pause after it */
const TYPE_MS = 850, AFTER_MS = 450;

/* plays once on scroll into view: typing dots, then the bubble pops, for each message; then the tail dots and the caption.
   Reduced motion (or no IntersectionObserver): it's simply shown, finished */
export function playChat(page, scroller) {
  const el = page.querySelector(".cs-chat");
  if (!el || reduce || !("IntersectionObserver" in window)) return () => {};
  el.classList.add("is-armed");
  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    let t = 200;
    for (const row of el.querySelectorAll(".cs-msg:not(.cs-msg--tail)")) {
      at(t, () => row.classList.add("is-typing"));
      t += TYPE_MS;
      at(t, () => { row.classList.remove("is-typing"); row.classList.add("is-in"); });
      t += AFTER_MS;
    }
    at(t, () => el.classList.add("is-done"));
  }, { root: scroller, threshold: 0.6 });
  io.observe(el);
  return () => { io.disconnect(); timers.forEach(clearTimeout); };
}
