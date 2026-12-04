import { reduce, EASE_IN, EASE_OUT, T } from "./motion.js";

/* THE pill slide: a pill leaves through its nearest screen edge while fading, and comes back the same way
   (T.pills, EASE_IN out / EASE_OUT in; reduced motion: a fade only). Used for the race stats and (i) button
   island ⇄ page (PageShell.js), the comment pill's first appearance (RunComments.js), the Feedback tab on phones
   (FeedbackPanel.js) and the comment pill + Feedback tab while the story pop-up is open on phones (InfoPanel.js).
   It animates the CSS `translate` property, so it stacks on any transform an element already has.
   slideOut leaves the pill held off screen until slideIn (or release) brings it back. */
const held = new WeakMap();
const done = (a) => a.finished.catch(() => {});

/* the offset that takes an element off screen through its nearest edge (measured where it rests) */
function offEdge(el) {
  const r = el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
  const ways = [[r.left, `${-(r.right + 8)}px 0`], [W - r.right, `${W - r.left + 8}px 0`], [r.top, `0 ${-(r.bottom + 8)}px`], [H - r.bottom, `0 ${H - r.top + 8}px`]];
  return ways.reduce((a, b) => (b[0] < a[0] ? b : a))[1];
}
function run(el, out) {
  held.get(el)?.cancel(); held.delete(el);   // back to rest first, so it's measured where it sits
  const off = offEdge(el), on = "0 0";
  const frames = reduce ? [{ opacity: 1 }, { opacity: 0 }] : [{ translate: on, opacity: 1 }, { translate: off, opacity: 0 }];
  const a = el.animate(out ? frames : frames.reverse(), { duration: reduce ? T.reduced : T.pills, easing: out ? EASE_IN : EASE_OUT, fill: out ? "forwards" : "backwards" });
  if (out) held.set(el, a);
  return done(a);
}
export const slideOut = (els) => Promise.all(els.filter(Boolean).map((el) => run(el, true)));
export const slideIn = (els) => Promise.all(els.filter(Boolean).map((el) => run(el, false)));
/* drop the held off-screen state at once, with no animation (once the element is hidden some other way) */
export const release = (els) => els.filter(Boolean).forEach((el) => { held.get(el)?.cancel(); held.delete(el); });
export const isOut = (el) => held.has(el);
