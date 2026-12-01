import { COIN_MESSAGES } from "../content/coins.js";
import "./coinMessage.css";

/* CoinMessage: one small glass pill just left of the LAP pill that slides out on a coin moment, holds HOLD_MS, then
   slides back and hides (coinMessage.css; copy in src/content/coins.js). Only loaded with COINS_ENABLED, by
   src/scene/coins.js. Nothing numeric shows: the coins are only counted here to know when to speak.
   Moments: the first coin of the visit, the milestones (the nth coin of the current lap) and the whole lap collected,
   each once per lap. One at a time: a new one replaces the one showing. The pill is an aria-live (polite) region.
   Desktop: centred on the LAP pill, 8 px to its left (its box, measured on resize); phones (no LAP pill): above the
   bottom tab bar. */
const HOLD_MS = 3000, OUT_MS = 300;

const el = document.createElement("p");
el.className = "coin-msg glass-dark";
el.setAttribute("aria-live", "polite");
document.body.appendChild(el);

const lap = document.querySelector(".lap");
const place = () => {
  const r = lap?.getBoundingClientRect();
  if (!r || !r.width) return;
  el.style.setProperty("--coin-right", `${window.innerWidth - r.left + 8}px`);
  el.style.setProperty("--coin-mid", `${r.top + r.height / 2}px`);
};
if (lap) new ResizeObserver(place).observe(lap);
window.addEventListener("resize", place);
place();

let firstShown = false, said = new Set(), timer = 0;
function say(text) {
  clearTimeout(timer);
  el.textContent = text;
  el.classList.add("is-on");
  timer = setTimeout(() => {
    el.classList.remove("is-on");
    timer = setTimeout(() => (el.textContent = ""), OUT_MS);   // gone from the live region once tucked away
  }, HOLD_MS);
}

/* a new lap: the per-lap moments can show again */
export function lapStarted() { said = new Set(); }

/* a coin was collected: lapCount = coins taken this lap, lapSize = coins in a lap. The strongest news wins: the whole
   lap, then a milestone, then the first coin of the visit */
export function coinCollected(lapCount, lapSize) {
  const milestone = COIN_MESSAGES.milestones.find((m) => m.at === lapCount);
  if (lapCount === lapSize && !said.has("lap")) { said.add("lap"); say(COIN_MESSAGES.lap); }
  else if (milestone && !said.has(milestone.at)) { said.add(milestone.at); say(milestone.text); }
  else if (!firstShown) say(COIN_MESSAGES.first);
  firstShown = true;
}
