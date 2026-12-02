import { esc } from "./html.js";
import { img, placeholder, bento, plates } from "./aboutSlides.js";

/* ---------- About on phones: full-bleed media + a thin strip (Figma "About — Full-bleed video + thin strip (phone 393)", 3382:14505) ----------
   One slide at a time, edge to edge between the header and a thin white strip: line 1 the slide's tag chip and title,
   line 2 its note (wrapping to two lines, never cut) with the black dots on the right. Each slide shows its phone media
   (CAROUSEL[i].phone in src/content/about.js): a clip, a picture, or the bento / plates in their portrait layout.
   A thin white line along the bottom of the media fills as the slide plays (a clip: its own length, played once;
   anything else: STAY s), then the next slide crossfades in. Swipe left / right or tap a dot to change; the mute
   button (top right, clips only) unmutes every clip from then on. Clips autoplay muted and inline, and only the one on
   screen plays (not while the page is hidden or scrolled away). Reduced motion: no autoplay and no crossfade; a tap on a
   clip plays / pauses it. Styles: .ab in src/styles/page.css. */
const RM = matchMedia("(prefers-reduced-motion: reduce)");
const STAY = { image: 5, bento: 8, plates: 6, placeholder: 4 };   // s, a slide that isn't a clip
const SWIPE = 40;                                                // px across that turns a slide
const ICON = {
  muted: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"/></svg>`,
  sound: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>`
};
const media = (s) => s.phone || {};
const isClip = (s) => !!media(s).video;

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
  let i = -1, layer = null, video = null, muted = true, inView = true, elapsed = 0, last = 0, raf = 0;
  const offs = [];
  const on = (el, type, fn, opt) => { el.addEventListener(type, fn, opt); offs.push(() => el.removeEventListener(type, fn, opt)); };

  /* one slide's layer: its clip, picture, bento or plates, cropped to fill */
  function build(s) {
    const m = media(s), el = document.createElement("div");
    el.className = "ab-slide";
    if (m.video) {
      const v = document.createElement("video");
      v.muted = v.defaultMuted = muted; v.playsInline = true; v.preload = "auto"; v.poster = m.poster || "";
      v.setAttribute("playsinline", ""); v.setAttribute("disablepictureinpicture", ""); v.setAttribute("aria-label", s.label || s.title);
      if (muted) v.setAttribute("muted", "");
      v.src = m.video; el.append(v);
    } else if (s.type === "bento") el.append(bento(s, m.layout === "portrait"));
    else if (s.type === "plates") el.append(plates(s, true, m.layout === "portrait"));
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
    const old = layer, oldVideo = video;
    layer = build(s); video = layer.querySelector("video");
    box.insertBefore(layer, mute);
    oldVideo?.pause();
    if (old) {
      if (RM.matches) old.remove();
      else { layer.classList.add("is-in"); requestAnimationFrame(() => requestAnimationFrame(() => layer?.classList.remove("is-in"))); setTimeout(() => old.remove(), 450); }
    }
    layer.classList.add("is-live");
    mute.hidden = !video;
    if (video) {   // (its listeners go with it when the layer is dropped)
      const v = video;
      v.addEventListener("ended", () => { if (v === video && !RM.matches) show(i + 1); });
      v.addEventListener("timeupdate", () => { if (v === video) progress(); });
    }
    elapsed = 0; progress(); run();
  }
  const go = (d) => show(i + d);

  /* the progress line: a clip's own time, or the slide's STAY */
  function progress() {
    const s = SL[i];
    const k = video ? (video.duration ? video.currentTime / video.duration : 0) : elapsed / (STAY[s.type] ?? STAY.image);
    bar.style.transform = `scaleX(${Math.min(1, k)})`;
  }
  /* plays only on screen and while the page is visible; non-clip slides count their STAY in the same loop */
  const live = () => inView && !document.hidden && !RM.matches;
  function run() {
    cancelAnimationFrame(raf); raf = 0;
    if (video) {
      if (live()) video.play().catch(() => {}); else if (!RM.matches) video.pause();
      return;
    }
    if (!live()) return;
    last = performance.now();
    const tick = (now) => {
      elapsed += Math.min(0.1, (now - last) / 1000); last = now; progress();
      if (elapsed >= (STAY[SL[i].type] ?? STAY.image)) { show(i + 1); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  /* ---------- input ---------- */
  on(mute, "click", () => {
    muted = !muted;
    if (video) { video.muted = muted; if (!muted) video.play().catch(() => {}); }
    mute.innerHTML = muted ? ICON.muted : ICON.sound;
    mute.setAttribute("aria-pressed", String(!muted)); mute.setAttribute("aria-label", muted ? "Turn sound on" : "Turn sound off");
  });
  dots.forEach((d) => on(d, "click", () => show(+d.dataset.i)));
  /* a swipe across changes the slide (up and down still scroll the page: touch-action pan-y); with reduced motion a tap
     on a clip plays / pauses it */
  let start = null;
  on(box, "pointerdown", (e) => { if (!e.target.closest("button")) start = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  on(box, "pointerup", (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y; start = null;
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && RM.matches && video) { if (video.paused) video.play().catch(() => {}); else video.pause(); }
  });
  on(box, "pointercancel", () => (start = null));
  on(document, "visibilitychange", run);
  const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; run(); }, { threshold: 0.25 });
  io.observe(box);

  show(0);

  return () => {
    cancelAnimationFrame(raf); io.disconnect(); offs.forEach((f) => f());
    for (const v of root.querySelectorAll("video")) { v.pause(); v.removeAttribute("src"); v.load(); }
    layer = video = null;
  };
}
