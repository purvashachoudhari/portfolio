import { esc } from "../../ui/html.js";
import "./Marquee.css";

/* Marquee: items sliding right → left in a seamless loop (Marquee.css). The items go in twice, in one track that moves
   by half its width per loop, so the second copy lands exactly where the first started. Pauses on hover. Reduced
   motion: still, the first copy only, scrollable sideways.
   marquee({ items: [html, …], speed: "45s", gap: "24px", className })
     speed      one loop's duration
     gap        the space after every item (also after the last, so both copies are the same width)
     className  the window's own class, for its size and look (height, radius, background) */
export const marquee = ({ items, speed = "45s", gap = "0px", className = "" }) => {
  const copy = (hidden) => `<div class="marquee-copy"${hidden ? ' aria-hidden="true"' : ""}>${items.join("")}</div>`;
  return `<div class="marquee${className ? ` ${esc(className)}` : ""}" style="--marquee-dur:${esc(speed)};--marquee-gap:${esc(gap)}">` +
    `<div class="marquee-track">${copy(false)}${copy(true)}</div></div>`;
};
