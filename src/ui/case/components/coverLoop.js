/* coverLoop: the one controller behind the animated covers (Mera's chatCover.js, Dining's notifyCover.js, Grateful's gratefulCover.js). A cover
   hands it its root and a player, { loop(), idle(), stop() }: "idle" is the cover's resting animation, "loop" its whole
   story, over and over. Where the cover is shown decides which runs:
     hero (the case page's cover): idle for `delay` ms, then the loop, for as long as the page is open.
     card (the Work card's banner): idle; while the card is hovered (a mouse or trackpad) or focused (the keyboard) the
           loop, back to idle when that ends. Touch screens: idle only; a tap opens the case (the card's link).
   Reduced motion is the player's to handle (its loop() and idle() do nothing).
   scale: an element (the cover's 1440 px wide Figma frame, as drawn) also keeps --s on the root: its width over 1440,
   a plain number for transform: scale(), so a cover can draw fixed-size parts at the frame's scale. Returns the cleanup. */
const pointer = matchMedia("(hover: hover) and (pointer: fine)");   // a mouse or trackpad: the card plays on hover
const FRAME = 1440;

export function coverLoop(root, player, { hero, delay = 0, scale = null }) {
  const offs = [];
  if (scale) {
    const fit = new ResizeObserver(([e]) => root.style.setProperty("--s", e.contentRect.width / FRAME));
    fit.observe(scale);
    offs.push(() => fit.disconnect());
  }
  if (hero) {
    if (delay) { const t = setTimeout(player.loop, delay); offs.push(() => clearTimeout(t)); }
    else player.loop();
  } else {
    /* the whole card (its link) is the hover / focus target. The check is made on each hover, so it follows a change
       of device (a tablet gaining a trackpad) */
    const target = root.closest("a") || root;
    const on = (e) => { if (pointer.matches || e.type === "focusin") player.loop(); }, off = () => player.idle();
    const pairs = [["pointerenter", on], ["pointerleave", off], ["focusin", on], ["focusout", off]];
    pairs.forEach(([n, f]) => target.addEventListener(n, f));
    offs.push(() => pairs.forEach(([n, f]) => target.removeEventListener(n, f)));
  }
  return () => { player.stop(); offs.forEach((f) => f()); };
}
