import { esc } from "../../ui/html.js";
import { reduce } from "../../motion.js";
import { loadColorTimeline, colorAt, easeColor, firstColor } from "../../lib/colorTimeline.js";
import { hueSatScreen, setHueSat } from "./HueSatScreen.js";
import "./CoverVideo.css";

/* CoverVideo: a case study cover that is a looping video with the product's hue / saturation screen over it (ETC, Figma
   3203:35331). The screen's selectors follow the light in the video: each frame reads the video's time, samples the
   case's colour timeline (hero.colors, a JSON file) and eases the shown colour toward it, so the selectors glide.
   Off screen the video and the loop pause. If the video can't play, or with reduced motion (no autoplay, the poster
   shows), the selectors rest on the timeline's first keyframe.
   hero: { video, poster, colors, alt, width, height, screen: { title } } */
const EASE = 0.15;   // the share of the gap to the target closed each frame

export const coverVideo = (h) => `<div class="case-hero cover-video" data-colors="${esc(h.colors)}">
    <video class="cover-video-media"${reduce ? "" : " autoplay"} muted loop playsinline preload="metadata" poster="${esc(h.poster)}"
      width="${+h.width}" height="${+h.height}" aria-label="${esc(h.alt)}"><source src="${esc(h.video)}" type="video/mp4"></video>
    <div class="cover-video-screen">${hueSatScreen({ title: h.screen.title })}</div>
  </div>`;

export function playCoverVideo(page, scroller) {
  const root = page.querySelector(".cover-video");
  if (!root) return () => {};
  const video = root.querySelector("video"), source = video.querySelector("source"), screen = root.querySelector(".hs");
  let tl = null, shown = null, raf = 0, visible = !("IntersectionObserver" in window), failed = reduce, stopped = false;

  const show = (c) => { shown = c; setHueSat(screen, c.h, c.s); };
  const tick = () => {
    raf = 0;
    if (!visible || failed) return;
    show(easeColor(shown, colorAt(tl, video.currentTime % tl.duration), EASE));
    raf = requestAnimationFrame(tick);
  };
  const resume = () => {
    if (failed || !visible) return;
    video.play().catch((e) => { if (e.name !== "AbortError") fail(); });   // AbortError: paused again before it started
    if (tl && !raf) raf = requestAnimationFrame(tick);
  };
  const pause = () => { cancelAnimationFrame(raf); raf = 0; if (!failed) video.pause(); };
  function fail() { pause(); failed = true; if (tl) show(firstColor(tl)); }

  loadColorTimeline(root.dataset.colors).then((t) => {
    if (stopped) return;
    tl = t; show(firstColor(t)); resume();
  }).catch(() => {});   // no timeline: the screen shows without selectors

  video.addEventListener("error", fail);
  source.addEventListener("error", fail);
  const io = "IntersectionObserver" in window && new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    visible ? resume() : pause();
  }, { root: scroller });
  if (io) io.observe(root); else resume();

  return () => {
    stopped = true; pause();
    if (io) io.disconnect();
    video.removeEventListener("error", fail); source.removeEventListener("error", fail);
  };
}
