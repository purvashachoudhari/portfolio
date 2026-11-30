import { esc } from "../../ui/html.js";
import { reduce } from "../../motion.js";
import "./ChatBubbles.css";

/* ChatBubbles: Mera's "said no one ever" text thread (ChatBubbles.css), used by its chat cover (ChatCover.js) on the
   case page and on the Work card. Each message row stacks its typing dots and its bubble in one cell, so the thread
   keeps its final size while it plays.
   chat: { messages: [{ from: "them" | "me", text }], caption }; "them" sits left (white), "me" right (accent).
   chatBubbles(chat, { mode }): the thread, in one of two modes (data-mode):
     "idle"  the first row's typing dots, bouncing, and nothing else
     "loop"  the whole exchange, over and over (chatThread().loop()): the first typing dots → its message pops in →
             the reply's typing dots → the reply pops in → the caption fades in → a hold → it all fades out → again
   chatThread(el): { loop(from), idle(), stop(), step() } switches a thread between the two (idle stops the loop and
   fades it out quickly, 250 ms, back to the dots); loop(from) starts the round at that step (where another thread left off), step() is the one showing.
   Reduced motion: no playing; "loop" shows the finished exchange, "idle" the still dots. */
const TYPE_MS = 1200, REPLY_TYPE_MS = 1000, AFTER_MS = 450, HOLD_MS = 2500, FADE_MS = 400, LEAVE_MS = 250;   // LEAVE_MS: back to idle (ChatBubbles.css .is-leaving)
/* the loop, as [step to show, how long it stays]. Steps (ChatBubbles.css): 0 the first typing dots, 1 its message,
   2 + the reply's typing dots, 3 the reply, 4 + the caption */
const LOOP = [[0, TYPE_MS], [1, AFTER_MS], [2, REPLY_TYPE_MS], [3, AFTER_MS], [4, HOLD_MS]];
const LAST = 4;

const dots = `<span class="chat-typing" aria-hidden="true"><i></i><i></i><i></i></span>`;
const row = (m) => { const side = m.from === "me" ? "me" : "them";
  return `<div class="chat-row chat-row--${side}">${dots}<p class="chat-bubble chat-bubble--${side}">${esc(m.text)}</p></div>`; };

export const chatBubbles = (chat, { mode = "loop" } = {}) =>
  `<div class="chat" data-mode="${mode}" data-step="${reduce && mode === "loop" ? LAST : 0}">
    ${chat.messages.map(row).join("")}
    <p class="chat-caption">${esc(chat.caption)}</p>
  </div>`;

export function chatThread(el) {
  let timer = 0, running = false;
  const show = (step) => { el.dataset.step = step; };
  const later = (ms, fn) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
  const run = (i) => {
    if (i === LOOP.length) {   // the end of a round: fade it all out, then start again from the first dots
      el.classList.add("is-out");
      return later(FADE_MS, () => { el.classList.remove("is-out"); run(0); });
    }
    const [step, ms] = LOOP[i];
    show(step);
    later(ms, () => run(i + 1));
  };
  return {
    loop(from = 0) {
      if (reduce || running) return;
      running = true; el.dataset.mode = "loop";
      el.classList.remove("is-out"); run(Math.max(0, LOOP.findIndex(([s]) => s === from)));
    },
    idle() {
      if (reduce || !running) return;
      running = false; el.dataset.mode = "idle";
      el.classList.add("is-out", "is-leaving");
      later(LEAVE_MS, () => { show(0); el.classList.remove("is-out", "is-leaving"); });
    },
    stop() { clearTimeout(timer); running = false; },
    step: () => (running ? +el.dataset.step : 0)
  };
}
