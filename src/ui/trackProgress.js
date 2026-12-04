import "./trackProgress.css";

/* TrackProgress (EXPERIMENT, branch exp/track-progress): a strip of the island's running track under the inner pages'
   black header, sticky with it (it lives inside .shell-head). A brighter red fill grows left → right as the page scrolls
   (0 at the top, 1 at the bottom), a runner marker rides at its front edge and bobs while scrolling, and the finish flag at
   the right end waves once on reaching 100%. Decorative: aria-hidden. Colours and sizes: tokens.css (--track-*).
     mountTrackProgress(head, scroller) → { reset() }   reset(): back to 0 (the shell calls it on every route change)
   Transform-only: scaleX on the fill, translateX on the marker, one requestAnimationFrame per scroll burst.
   prefers-reduced-motion: the fill and marker still follow the scroll; no bob, no wave (trackProgress.css). */
const RUNNER = `<svg viewBox="0 0 24 24" width="14" height="14" focusable="false"><g fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 8.5 9 13.5l3.5 2.5 1 5"/><path d="M9 13.5 6.5 17H3.5"/><path d="M10.5 8.5 7 10l-1.5 3"/><path d="M10.5 8.5l3 2.5h4"/></g><circle cx="13.5" cy="4.5" r="2.4" fill="#000"/></svg>`;
const FLAG = `<svg viewBox="0 0 16 16" width="16" height="16" focusable="false"><path d="M3 1.5v13.5" stroke="#FFF" stroke-width="1.5" stroke-linecap="round"/><g class="tp-cloth"><rect x="3.75" y="1.5" width="10" height="7" fill="#FFF"/><path fill="#000" d="M3.75 1.5h2.5V4h-2.5zM8.75 1.5h2.5V4h-2.5zM6.25 4h2.5v2.5h-2.5zM11.25 4h2.5v2.5h-2.5zM3.75 6.5h2.5v2h-2.5zM8.75 6.5h2.5v2h-2.5z"/></g></svg>`;
const IDLE_MS = 140;   // no scroll for this long = the runner stops

export function mountTrackProgress(head, scroller) {
  const el = document.createElement("div");
  el.className = "track-progress";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<div class="tp-lane"><div class="tp-fill"></div><div class="tp-marker"><div class="tp-runner">${RUNNER}</div></div></div><div class="tp-flag">${FLAG}</div>`;
  head.append(el);
  const lane = el.querySelector(".tp-lane"), fill = el.querySelector(".tp-fill"), marker = el.querySelector(".tp-marker"), flag = el.querySelector(".tp-flag");

  let laneW = 0, half = 0, queued = false, idle = 0, done = false;
  const measure = () => { laneW = lane.clientWidth; half = marker.offsetWidth / 2; };
  function draw() {
    queued = false;
    const max = scroller.scrollHeight - scroller.clientHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / max)) : 0;
    fill.style.transform = `scaleX(${p})`;
    marker.style.transform = `translateX(${Math.max(half, p * laneW).toFixed(1)}px)`;
    const atEnd = p >= 0.999;
    if (atEnd && !done) { flag.classList.remove("is-waving"); void flag.offsetWidth; flag.classList.add("is-waving"); }
    done = atEnd;
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };

  scroller.addEventListener("scroll", () => {
    queue();
    el.classList.add("is-running");
    clearTimeout(idle);
    idle = setTimeout(() => el.classList.remove("is-running"), IDLE_MS);
  }, { passive: true });
  flag.addEventListener("animationend", () => flag.classList.remove("is-waving"));
  new ResizeObserver(() => { measure(); queue(); }).observe(lane);
  measure();

  return {
    reset() {
      clearTimeout(idle); el.classList.remove("is-running"); flag.classList.remove("is-waving");
      done = false;
      fill.style.transform = "scaleX(0)"; marker.style.transform = `translateX(${half}px)`;
      queue();   // then follow wherever the new page actually is (a restored scroll position on Back)
    }
  };
}
