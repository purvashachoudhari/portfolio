import "./trackProgress.css";

/* TrackProgress (EXPERIMENT, branch exp/track-progress): a mini island strip fixed along the bottom of the inner pages
   (it lives in .shell, outside the scroller): grass, the running track, and the runner on it (phones: just the track,
   above the nav pill). aria-hidden, pointer-events: none. A brighter red fill grows left → right as the page scrolls (0 at the top, 1 at the bottom) and the runner
   stands on the track at its front edge, kept fully on screen at both ends. Decorative: aria-hidden. Colours and sizes: tokens.css (--track-*).
     mountTrackProgress(shell, scroller) → { reset(), sleep() }
       reset(): back to 0, standing (the shell calls it on every route change); wakes the 3D runner if it's asleep
       sleep(): the pages are closing (back to the island): the 3D runner's renderer is disposed, the circle shows again
   The runner: a white circle with a running figure (bobs while scrolling) until the tiny 3D Bitmoji runner
   (src/scene/runner/miniRunner.js) has loaded, lazily after the page; then they crossfade. No WebGL: the circle stays.
   Transform-only: scaleX on the fill, translateX on the marker, one requestAnimationFrame per scroll burst.
   prefers-reduced-motion: the fill and marker still follow the scroll; no bob, no run (she stands and turns). */
const RUNNER = `<svg viewBox="0 0 24 24" width="14" height="14" focusable="false"><g fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 8.5 9 13.5l3.5 2.5 1 5"/><path d="M9 13.5 6.5 17H3.5"/><path d="M10.5 8.5 7 10l-1.5 3"/><path d="M10.5 8.5l3 2.5h4"/></g><circle cx="13.5" cy="4.5" r="2.4" fill="#000"/></svg>`;
const IDLE_MS = 150;   // no scroll for this long = the runner stops (the 3D runner keeps its own, the same)

export function mountTrackProgress(shell, scroller) {
  const el = document.createElement("div");
  el.className = "track-progress";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<div class="tp-grass"></div><div class="tp-track"><div class="tp-fill"></div></div><div class="tp-marker"><div class="tp-runner">${RUNNER}</div></div>`;
  shell.append(el);
  const track = el.querySelector(".tp-track"), fill = el.querySelector(".tp-fill"), marker = el.querySelector(".tp-marker"), dot = el.querySelector(".tp-runner");

  /* ---------- the 3D runner: one at a time, made after the page has loaded; gone while the island is up ---------- */
  let avatar = null, canvas = null, waking = null, asleep = false, noGL = false;
  const pageLoaded = new Promise((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", r, { once: true })));
  const idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200));
  function wake() {
    asleep = false;   // (also keeps one that's still loading)
    if (avatar || waking || noGL) return;
    waking = pageLoaded.then(() => new Promise(idle)).then(async () => {
      if (asleep) return;
      const { createMiniRunner } = await import("../scene/runner/miniRunner.js");
      if (asleep) return;
      canvas = document.createElement("canvas"); canvas.className = "tp-avatar";
      marker.append(canvas);
      const a = await createMiniRunner(canvas);
      if (!a || asleep) { a?.dispose(); canvas.remove(); canvas = null; return; }
      avatar = a;
      requestAnimationFrame(() => { el.classList.add("has-avatar"); measure(); queue(); });   // crossfade (CSS)
    }).catch((e) => {
      canvas?.remove(); canvas = null;
      if (/webgl|context/i.test(String(e?.message))) noGL = true;   // no WebGL: the circle stays for good
      console.warn("Track progress: 3D runner unavailable; keeping the circle.", e);
    }).finally(() => { waking = null; });
  }
  function sleep() {
    asleep = true;
    el.classList.remove("has-avatar");
    avatar?.dispose(); avatar = null;
    canvas?.remove(); canvas = null;   // a disposed WebGL canvas can't be reused: wake() makes a new one
    measure();
  }

  /* ---------- progress ---------- */
  let trackW = 0, half = 0, queued = false, idleT = 0, lastTop = null, lastT = 0, quiet = false;
  /* half: the runner's half width (her canvas once she shows, else the circle), so she never hangs off either end */
  const measure = () => { trackW = track.clientWidth; half = ((el.classList.contains("has-avatar") && canvas) ? canvas : dot).offsetWidth / 2; };
  function draw() {
    queued = false;
    const top = scroller.scrollTop, now = performance.now();
    const max = scroller.scrollHeight - scroller.clientHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
    fill.style.transform = `scaleX(${p})`;
    marker.style.transform = `translateX(${Math.min(trackW - half, Math.max(half, p * trackW)).toFixed(1)}px)`;
    /* her pace: how fast the page moved since the last frame (px/ms), and which way */
    if (lastTop !== null && top !== lastTop) avatar?.drive(Math.abs(top - lastTop) / Math.max(1, now - lastT), Math.sign(top - lastTop));
    lastTop = top; lastT = now; quiet = false;
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };

  scroller.addEventListener("scroll", () => {
    queue();
    if (quiet) return;   // the jump to a new page's scroll position isn't running
    el.classList.add("is-running");
    clearTimeout(idleT);
    idleT = setTimeout(() => el.classList.remove("is-running"), IDLE_MS);
  }, { passive: true });
  new ResizeObserver(() => { measure(); queue(); }).observe(track);
  measure();

  return {
    reset() {
      clearTimeout(idleT); el.classList.remove("is-running");
      lastTop = null; quiet = true;
      fill.style.transform = "scaleX(0)"; marker.style.transform = `translateX(${half}px)`;
      avatar?.halt();
      wake();
      queue();   // then follow wherever the new page actually is (a restored scroll position on Back)
    },
    sleep
  };
}
