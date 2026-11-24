/* motion settings shared by the page shell (kept free of three.js so the 3D scene can load lazily) */
export const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const EASE_OUT = "cubic-bezier(.22,1,.36,1)";
export const EASE_IN = "cubic-bezier(.64,0,.78,0)";   // the mirror of EASE_OUT, for reversing a slide

/* ---------- tuning (ms) ---------- */
export const T = {
  sheet: 600,        // island ⇄ page: the frosted sheet slides up / back down
  swap: 250,         // page ⇄ page: content crossfade + rise
  rise: 8,           // px the new page's content rises
  shared: 450,       // work card image → case-study cover
  reduced: 150,      // every transition with prefers-reduced-motion (fades only)
  tickerSpeed: 32    // px per second, announcement bar
};
