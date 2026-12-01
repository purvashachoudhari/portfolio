import { esc, media } from "../../html.js";
import { reduce } from "../../../motion.js";
import "./caseMedia.css";

/* CaseMedia: a case study picture or video in the same frame (cls: the frame's size, radius and position, e.g.
   "cs-img cs-img--screen"). The media data says which:
     an image   { image, alt, width, height }                          → html.js media()
     a video    { type: "video", src, poster?, alt, width, height }    → a muted, looping, silent video, no controls,
                                                                         covering the frame like the image would
   initCaseMedia: a video plays only while at least half of it is on screen and pauses when it leaves. With reduced
   motion it never starts by itself: it shows its poster (or, without one, its first frame) and a small play button
   that starts and pauses it. */
const VISIBLE = 0.5;

export const caseMedia = (m = {}, cls = "", attrs = "") => {
  if (m.type !== "video") return media(m, cls, attrs);
  const size = m.width && m.height ? ` width="${+m.width}" height="${+m.height}"` : "";
  /* no poster: ask for a frame half a second in, so the frame isn't blank before it plays */
  const src = m.poster ? m.src : `${m.src}#t=0.5`;
  return `<div class="ph cs-media-video ${cls}" ${attrs}>
    <video src="${esc(src)}"${m.poster ? ` poster="${esc(m.poster)}"` : ""}${size} muted loop playsinline preload="metadata" disablepictureinpicture
      aria-label="${esc(m.alt)}"></video>${reduce ? `
    <button class="cs-media-play" type="button" aria-label="Play video: ${esc(m.alt)}" aria-pressed="false"><span aria-hidden="true"></span></button>` : ""}
  </div>`;
};

function watch(box, scroller) {
  const video = box.querySelector("video"), btn = box.querySelector(".cs-media-play");
  video.muted = true;   // never sound, even if the attribute is lost
  let wanted = !reduce;   // reduced motion: only after a press
  const play = () => video.play().catch(() => {});   // a browser may refuse; the frame just stays put
  const show = (on) => { if (btn) { btn.setAttribute("aria-pressed", String(on)); btn.setAttribute("aria-label", `${on ? "Pause" : "Play"} video: ${video.getAttribute("aria-label")}`); } };
  let inView = false;
  const io = new IntersectionObserver(([e]) => {
    inView = e.intersectionRatio >= VISIBLE;
    if (inView && wanted) play();
    else if (!inView) { video.pause(); if (reduce) { wanted = false; show(false); } }
  }, { root: scroller, threshold: [0, VISIBLE] });
  io.observe(box);
  const onBtn = () => { wanted = video.paused; if (wanted) play(); else video.pause(); show(wanted); };
  btn?.addEventListener("click", onBtn);
  return () => { io.disconnect(); btn?.removeEventListener("click", onBtn); video.pause(); };
}

/* arms every case video on the page; returns the clean-up */
export function initCaseMedia(page, scroller) {
  if (!("IntersectionObserver" in window)) return () => {};
  const stops = [...page.querySelectorAll(".cs-media-video")].map((box) => watch(box, scroller));
  return () => stops.forEach((f) => f());
}
