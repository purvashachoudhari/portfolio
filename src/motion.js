/* motion settings shared by the page shell (kept free of three.js so the 3D scene can load lazily) */
export const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const EASE_OUT = "cubic-bezier(.22,1,.36,1)";
export const EASE_IN = "cubic-bezier(.64,0,.78,0)";   // the mirror of EASE_OUT, for reversing a slide
export const EASE_BACK = "cubic-bezier(.2,.8,.2,1)";   // case cover → its Work card: quick, settling

/* ---------- tuning (ms) ---------- */
export const T = {
  slide: 300,        // island ⇄ page: titles slide out left / in from the left, the nav pill out right / in from the right
  pills: 300,        // island ⇄ page: the lap + metrics pills slide out to their nearest screen edge / back in
  sheet: 600,        // island ⇄ page: the white sheet rises / drops
  landAt: 0.9,       // island → page: the page title and nav slide in once the sheet is this far up (and the reverse on the way down)
  roll: 350,         // page ⇄ page: the title rolls up / down in its one-line frame
  slot: 150,         // into / out of a case study: the back button's slot opens / closes, its arrow pops in / fades out
  arrowAfter: 150,   // … the arrow pops in this long after the title has landed
  swap: 250,         // page ⇄ page: the content crossfade
  shared: 450,       // work card → case-study cover (the cover flies between the two boxes, ease-in-out)
  back: 300,         // case-study cover → its work card
  leave: 150,        // the card ⇄ cover moves: the page around the cover fades out (and, back on Work, in again)
  reduced: 150,      // every transition with prefers-reduced-motion (fades only)
  tickerSpeed: 32    // px per second, announcement bar
};
