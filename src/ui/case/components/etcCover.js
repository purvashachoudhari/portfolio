import { esc } from "../../html.js";
import { reduce } from "../../../motion.js";
import { loadColorTimeline, colorAt, easeColor, firstColor } from "../../../lib/colorTimeline.js";
import { hueSatScreen, setHueSat } from "./hueSatScreen.js";
import "./etcCover.css";

/* EtcCover: the ETC cover, a looping video with the fixture's hue / saturation screen over it (Figma 3203:35331), used
   by the case page's cover (mode "hero") and its Work card (mode "card"). The screen's selectors follow the light in
   the video: each frame samples the colour timeline (hero.colors, a JSON file) at the video's time and eases the shown
   colour toward it. The poster covers the video until it is actually playing.
     hero: autoplays and loops; the video and the loop pause while it is off screen.
     card: rests on the poster (preload none, no src until it is first needed). It plays from the start while the card
           is hovered or focused, or, on touch screens, while 60 % of it is on screen; when that ends it pauses, the
           poster fades back and the selectors return to the first keyframe.
   With reduced motion, or if the video can't play, only the poster shows, with the selectors on the first keyframe.
   hero: { video, poster, colors, alt, width, height, screen: { title } }. attrs: extra attributes for the root. */
const EASE = 0.15;   // the share of the gap to the target closed each frame
const CARD_VISIBLE = 0.6;

export const etcCover = (h, mode, attrs = "") => {
  const hero = mode === "hero";
  return `<div class="etc-cover etc-cover--${mode} ${hero ? "case-hero" : "card-img"}" data-mode="${mode}" data-src="${esc(h.video)}" data-colors="${esc(h.colors)}"${attrs ? ` ${attrs}` : ""}>
    <video class="etc-cover-video"${hero ? ` src="${esc(h.video)}"${reduce ? "" : " autoplay"}` : ""} muted loop playsinline preload="${hero ? "metadata" : "none"}"
      poster="${esc(h.poster)}" width="${+h.width}" height="${+h.height}" aria-hidden="true"></video>
    <img class="etc-cover-poster" src="${esc(h.poster)}" alt="${esc(h.alt)}" width="${+h.width}" height="${+h.height}" loading="${hero ? "eager" : "lazy"}" decoding="async">
    <div class="etc-cover-screen">${hueSatScreen({ title: h.screen.title })}</div>
  </div>`;
};

function playCover(root, scroller) {
  const card = root.dataset.mode === "card";
  const video = root.querySelector("video"), screen = root.querySelector(".hs");
  let tl = null, shown = null, raf = 0, playing = false, failed = reduce, stopped = false;

  const show = (c) => { shown = c; setHueSat(screen, c.h, c.s); };
  /* while playing, follow the video; otherwise glide back to the first keyframe and stop there */
  const tick = () => {
    raf = 0;
    const target = playing ? colorAt(tl, video.currentTime % tl.duration) : firstColor(tl);
    const next = easeColor(shown, target, EASE);
    if (!playing && Math.abs(next.h - target.h) < 0.2 && Math.abs(next.s - target.s) < 0.2) { show(target); return; }
    show(next);
    raf = requestAnimationFrame(tick);
  };
  const glide = () => { if (tl && !raf && !stopped) raf = requestAnimationFrame(tick); };

  const play = (fromStart) => {
    if (failed || playing) return;
    if (!video.getAttribute("src")) video.src = root.dataset.src;   // the card loads its video on first use
    if (fromStart) video.currentTime = 0;
    playing = true;
    /* the poster lifts once it really plays (the promise also settles when the hero had already autoplayed);
       AbortError: paused again before it started */
    video.play().then(() => { if (playing) root.classList.add("is-playing"); }, (e) => { if (e.name !== "AbortError") fail(); });
    glide();
  };
  const pause = (reset) => {
    playing = false;
    video.pause();
    if (reset) { root.classList.remove("is-playing"); video.currentTime = 0; }
    glide();
  };
  function fail() { pause(true); failed = true; }

  loadColorTimeline(root.dataset.colors).then((t) => {
    if (stopped) return;
    tl = t; show(firstColor(t)); glide();
  }).catch(() => {});   // no timeline: the screen shows without selectors

  video.addEventListener("error", fail);
  const off = [() => video.removeEventListener("error", fail)];

  const hasIO = "IntersectionObserver" in window;
  if (card && matchMedia("(hover: hover)").matches) {
    /* the whole card (its link) is the hover / focus target */
    const target = root.closest("a") || root, on = () => play(true), out = () => pause(true);
    for (const [n, f] of [["pointerenter", on], ["pointerleave", out], ["focusin", on], ["focusout", out]]) {
      target.addEventListener(n, f); off.push(() => target.removeEventListener(n, f));
    }
  } else if (hasIO) {
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play(card) : pause(card)), { root: scroller, threshold: card ? CARD_VISIBLE : 0 });
    io.observe(root); off.push(() => io.disconnect());
  } else if (!card) play(false);

  return () => { stopped = true; cancelAnimationFrame(raf); playing = false; video.pause(); off.forEach((f) => f()); };
}

/* starts every ETC cover in a page; returns the cleanup */
export function initEtcCovers(page, scroller) {
  const stops = [...page.querySelectorAll(".etc-cover")].map((el) => playCover(el, scroller));
  return () => stops.forEach((f) => f());
}
