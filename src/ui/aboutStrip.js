import { esc } from "./html.js";
import { img, placeholder, bento, plates } from "./aboutSlides.js";

/* ---------- About on phones: full-bleed media + a thin strip (Figma "About — Full-bleed video + thin strip (phone 393)", 3382:14505) ----------
   One slide at a time, filling the media area between the header and a thin white strip: line 1 the slide's tag chip
   and title, line 2 its note (wrapping to two lines, never cut) with the black dots on the right. Each slide is drawn by
   its phone.layout (CAROUSEL[i].phone in src/content/about.js): "single" (a picture or one clip), "awards" (the
   hackathon cards), "grid-2x2" / "grid-2-1" (the slide's videos, all playing together, looped) or "plates".
   A thin white line along the bottom of the media fills as the slide plays (one clip: its own length, played once; a
   grid: its longest clip, or GRID_MIN s if they're all shorter; anything else: STAY s), then the next slide crossfades
   in. Swipe left / right or tap a dot to change; the mute button (top right, slides with video) turns sound on from then
   on: a single clip's, or a grid's first (top-left) clip only. Clips autoplay muted and inline, and only the slide on
   screen plays (not while the page is hidden or scrolled away). Reduced motion: no autoplay and no crossfade; a tap on
   the media plays / pauses its clips. Styles: .ab in src/styles/page.css. */
const RM = matchMedia("(prefers-reduced-motion: reduce)");
const STAY = { image: 5, bento: 8, plates: 6, placeholder: 4 };   // s, a slide that isn't a clip
const GRID_MIN = 8;                                              // s, a video grid at the least
const GRIDS = { "grid-2x2": 4, "grid-2-1": 3 };                  // layout: how many of the slide's videos it shows
const SWIPE = 40;                                                // px across that turns a slide
const ICON = {
  muted: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"/></svg>`,
  sound: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>`
};
const media = (s) => s.phone || {};
/* the layout a slide is drawn with: phone.layout, or a guess from its type for a slide that doesn't name one */
const layoutOf = (s) => media(s).layout || (s.type === "bento" ? "awards" : s.type === "plates" ? "plates" : s.type === "wall" ? "grid-2x2" : "single");

/* the hackathon titles: 3 lines at most at their set size, else 14 px (never clipped: the cards' rows grow to fit and,
   past the media's height, the cards scroll) */
function fitAwards(el) {
  for (const t of el.querySelectorAll(".cc-tile-name")) {
    t.classList.remove("is-small");
    const lh = parseFloat(getComputedStyle(t).lineHeight);
    if (lh && t.scrollHeight > lh * 3 + 1) t.classList.add("is-small");
  }
  el.classList.toggle("is-over", el.scrollHeight > el.clientHeight + 1);
}

export function stripHTML(slides) {
  const n = slides.length, s = slides[0];
  return `<section class="ab" role="region" aria-roledescription="carousel" aria-label="About me">
    <div class="ab-media" role="group" aria-label="Slides: swipe left or right to change slide">
      <button class="ab-mute" type="button" aria-label="Turn sound on" aria-pressed="false" hidden>${ICON.muted}</button>
      <div class="ab-progress" aria-hidden="true"><span class="ab-bar"></span></div>
    </div>
    <div class="ab-strip">
      <div class="ab-line1" aria-live="polite" aria-atomic="true"><span class="ab-tag">${esc(s?.tag || "")}</span><p class="ab-title">${esc(s?.title || "")}</p></div>
      <div class="ab-line2"><p class="ab-note">${esc(s?.note || "")}</p>
        <div class="cc-dots ab-dots" role="group" aria-label="Choose a slide">${slides.map((x, i) =>
          `<button class="cc-dot" type="button" data-i="${i}" aria-label="Slide ${i + 1} of ${n}: ${esc(x.title)}"${i ? "" : ` aria-current="true"`}></button>`).join("")}</div>
      </div>
    </div>
  </section>`;
}

export function mountStrip(root, SL) {
  const N = SL.length;
  if (!root || !N) return () => {};
  const box = root.querySelector(".ab-media"), mute = root.querySelector(".ab-mute"), bar = root.querySelector(".ab-bar");
  const tag = root.querySelector(".ab-tag"), title = root.querySelector(".ab-title"), note = root.querySelector(".ab-note");
  const dots = [...root.querySelectorAll(".cc-dot")];
  let i = -1, layer = null, video = null, videos = [], grid = false, length = 0, muted = true, inView = true, elapsed = 0, last = 0, raf = 0;
  const offs = [];
  const on = (el, type, fn, opt) => { el.addEventListener(type, fn, opt); offs.push(() => el.removeEventListener(type, fn, opt)); };

  /* a clip: inline, no picture-in-picture; muted unless sound is on and it's the one that may play it (single, or a
     grid's first) */
  const clip = (src, poster, loud, label) => {
    const v = document.createElement("video");
    const mute = muted || !loud;
    v.muted = v.defaultMuted = mute; v.playsInline = true; v.preload = "auto"; v.poster = poster || "";
    v.setAttribute("playsinline", ""); v.setAttribute("disablepictureinpicture", "");
    if (mute) v.setAttribute("muted", "");
    if (label) v.setAttribute("aria-label", label); else v.setAttribute("aria-hidden", "true");
    v.dataset.loud = loud ? "1" : "";
    v.src = src; return v;
  };
  let fitOff = null;   // the awards' refit on resize, for the slide on screen
  /* one slide's layer, filling the media area */
  function build(s) {
    const m = media(s), lay = layoutOf(s), el = document.createElement("div");
    el.className = "ab-slide";
    if (GRIDS[lay]) {
      const g = document.createElement("div");
      g.className = `ab-grid ab-grid--${lay}`; g.setAttribute("role", "img"); g.setAttribute("aria-label", s.label || s.title);
      (s.videos || []).slice(0, GRIDS[lay]).forEach((x, k) => {
        const v = clip(x.src, x.poster, k === 0, ""); v.loop = true; v.setAttribute("loop", ""); g.append(v);
      });
      el.append(g);
    } else if (lay === "awards") {
      const b = bento(s, true, false); b.classList.add("ab-awards"); el.append(b);
    } else if (lay === "plates") el.append(plates(s, true, true));
    else if (m.video) el.append(clip(m.video, m.poster, true, s.label || s.title));
    else if (s.type === "placeholder") el.append(placeholder(s));
    else el.append(img(m.image || s.src || s.poster, s.alt || s.title));
    if (m.focus) el.style.setProperty("--focus", m.focus);
    return el;
  }

  function show(j) {
    j = ((j % N) + N) % N;
    if (j === i) return;
    i = j; const s = SL[i];
    /* the strip and the dots */
    tag.textContent = s.tag || ""; tag.hidden = !s.tag; title.textContent = s.title; note.textContent = s.note || "";
    dots.forEach((d, k) => (k === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
    /* the new layer crossfades in over the old one (at once with reduced motion), which is then dropped */
    const old = layer, oldVideos = videos;
    layer = build(s); videos = [...layer.querySelectorAll("video")];
    grid = !!GRIDS[layoutOf(s)]; video = grid ? null : videos[0] || null;
    box.insertBefore(layer, mute);
    oldVideos.forEach((v) => v.pause());
    fitOff?.(); fitOff = null;
    const aw = layer.querySelector(".ab-awards");
    if (aw) {
      const fit = () => fitAwards(aw), ro = new ResizeObserver(fit);
      ro.observe(aw); document.fonts?.ready.then(() => aw.isConnected && fit());
      fitOff = () => ro.disconnect();
    }
    if (old) {
      if (RM.matches) old.remove();
      else { layer.classList.add("is-in"); requestAnimationFrame(() => requestAnimationFrame(() => layer?.classList.remove("is-in"))); setTimeout(() => old.remove(), 450); }
    }
    layer.classList.add("is-live");
    mute.hidden = !videos.length;
    if (video) {   // (its listeners go with it when the layer is dropped)
      const v = video;
      v.addEventListener("ended", () => { if (v === video && !RM.matches) show(i + 1); });
      v.addEventListener("timeupdate", () => { if (v === video) progress(); });
    }
    /* a grid stays as long as its longest clip, or GRID_MIN s if they're all shorter (known as their lengths load) */
    length = grid ? GRID_MIN : (STAY[s.type] ?? STAY.image);
    if (grid) {
      const vs = videos;
      vs.forEach((v) => v.addEventListener("loadedmetadata", () => {
        if (vs === videos) length = Math.max(GRID_MIN, ...vs.map((x) => (Number.isFinite(x.duration) ? x.duration : 0)));
      }));
    }
    elapsed = 0; progress(); run();
  }
  const go = (d) => show(i + d);

  /* the progress line: a clip's own time, or the slide's STAY */
  function progress() {
    const k = video ? (video.duration ? video.currentTime / video.duration : 0) : elapsed / length;
    bar.style.transform = `scaleX(${Math.min(1, k)})`;
  }
  /* plays only on screen and while the page is visible; slides that aren't one clip count their length in the same loop
     (a grid's clips play together while it runs) */
  const live = () => inView && !document.hidden && !RM.matches;
  function run() {
    cancelAnimationFrame(raf); raf = 0;
    if (live()) videos.forEach((v) => v.play().catch(() => {})); else if (!RM.matches) videos.forEach((v) => v.pause());
    if (video || !live()) return;
    last = performance.now();
    const tick = (now) => {
      elapsed += Math.min(0.1, (now - last) / 1000); last = now; progress();
      if (elapsed >= length) { show(i + 1); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  /* ---------- input ---------- */
  on(mute, "click", () => {
    muted = !muted;
    for (const v of videos) if (v.dataset.loud) { v.muted = muted; if (!muted && live()) v.play().catch(() => {}); }
    mute.innerHTML = muted ? ICON.muted : ICON.sound;
    mute.setAttribute("aria-pressed", String(!muted)); mute.setAttribute("aria-label", muted ? "Turn sound on" : "Turn sound off");
  });
  dots.forEach((d) => on(d, "click", () => show(+d.dataset.i)));
  /* a swipe across changes the slide (up and down still scroll the page: touch-action pan-y); with reduced motion a tap
     on the media plays / pauses its clips */
  let start = null;
  on(box, "pointerdown", (e) => { if (!e.target.closest("button")) start = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  on(box, "pointerup", (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y; start = null;
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && RM.matches && videos.length) {
      const play = videos[0].paused;
      videos.forEach((v) => (play ? v.play().catch(() => {}) : v.pause()));
    }
  });
  on(box, "pointercancel", () => (start = null));
  on(document, "visibilitychange", run);
  const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; run(); }, { threshold: 0.25 });
  io.observe(box);

  show(0);

  return () => {
    cancelAnimationFrame(raf); io.disconnect(); offs.forEach((f) => f()); fitOff?.();
    for (const v of root.querySelectorAll("video")) { v.pause(); v.removeAttribute("src"); v.load(); }
    layer = video = null; videos = [];
  };
}
