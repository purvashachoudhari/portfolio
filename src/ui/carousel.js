import { esc } from "./html.js";

/* ---------- About: the phone-stack carousel (Figma "About — Phone stack carousel", 3070:11603) ----------
   A phone in the middle shows the current slide (photo or video); behind it, three cards a side (one on phones) show the
   slides before and after it, as posters. The slides loop: card k shows slide k mod N, so with five slides the outer
   cards repeat. Everything is laid out from one number, p (which card is centred; fractional while it moves), so a drag,
   a click on a card, the arrow keys, the dots and autoplay all move the same way.
   Inside the phone the screen swipes one screen-width per slide, while the cards outside slide and grow in behind it.

   Content: CAROUSEL in src/content/about.js. Styles: .cc in src/styles/page.css. */

const RM = matchMedia("(prefers-reduced-motion: reduce)");
const PHONE = matchMedia("(max-width: 768px)");
const EXTRA = 161;                     // px of height besides the phone and the page padding: the stage's 24 above + 32 below, caption 69, 20 + 8 dots, 8 spare
const DUR = 500;                       // ms, a slide change
const IMAGE_S = 5, VIDEO_MAX_S = 10;   // how long a slide stays when autoplaying
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const mod = (a, n) => ((a % n) + n) % n;

/* sizes in px. Laptop: phone 290×600, 6 px bezel, 50 px radius; cards 300 wide, 74 / 68 / 61% of the phone's height,
   each showing 175 / 165 / 130 px beyond the next one in. Phones: phone 240×500, one card a side, the same proportions.
   fit (≤ 1) shrinks it all when the window is too short to show the phone and its caption without scrolling */
function geometry(phone, fit = 1) {
  const PW = Math.round((phone ? 240 : 290) * fit), PH = Math.round((phone ? 500 : 600) * fit), s = PH / 600;
  const BEZEL = 6, RADIUS = Math.round(50 * s), CW = Math.round(300 * s), CARD_R = 18;
  const stack = [[175, 0.74], [165, 0.68], [130, 0.61]].slice(0, phone ? 1 : 3);
  /* the table at whole offsets 0, 1, 2, …: x of the centre, width, height, opacity. 0 = the phone's screen (hidden behind
     the phone), one past the last card = where cards fade in from / out to */
  /* r: the corner radius. At 0 a card is exactly the screen, so it takes the screen's radius (the phone's minus the bezel)
     and its corners can't show past the phone's curved corners */
  const T = [{ x: 0, w: PW - 2 * BEZEL, h: PH - 2 * BEZEL, r: RADIUS - BEZEL, a: 1 }];
  let edge = PW / 2;
  for (const [peek, k] of stack) { edge += peek * s; T.push({ x: edge - CW / 2, w: CW, h: PH * k, r: CARD_R, a: 1 }); }
  const last = T[T.length - 1], prev = T[T.length - 2];
  T.push({ x: last.x + (last.x - prev.x) * 0.8, w: CW, h: last.h * 0.92, r: CARD_R, a: 0 });
  const at = (o) => {
    const a = Math.min(Math.abs(o), T.length - 1), i = Math.min(Math.floor(a), T.length - 2), f = a - i, A = T[i], B = T[i + 1];
    const l = (u, v) => u + (v - u) * f;
    return { x: Math.sign(o) * l(A.x, B.x), w: l(A.w, B.w), h: l(A.h, B.h), r: l(A.r, B.r), a: l(A.a, B.a), z: 100 - Math.round(a * 10) };
  };
  return { PW, PH, BEZEL, RADIUS, sides: stack.length, at, reach: T.length - 1, step: T[1].x, screenW: T[0].w };
}

const ICON = {
  pause: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>`
};
const caption = (s) => `<div class="cc-cap"><p class="cc-title">${esc(s.title)}</p><p class="cc-note">${esc(s.note)}</p></div>`;

/* the markup (the About view puts it below the intro); mountCarousel() brings it to life */
export function carouselHTML(slides) {
  const n = slides.length;
  return `<section class="cc" role="region" aria-roledescription="carousel" aria-label="About me">
    <div class="cc-stage" tabindex="0" role="group" aria-label="Slides: use the left and right arrow keys to change slide">
      <div class="cc-cards" aria-hidden="true"></div>
      <div class="cc-phone">
        <div class="cc-screen"></div>
        <span class="cc-island" aria-hidden="true"></span>
        <button class="cc-play" type="button" aria-label="Play video" hidden>${ICON.play}</button>
        <button class="cc-toggle" type="button" aria-label="Pause slideshow">${ICON.pause}</button>
      </div>
      <div class="cc-fade cc-fade--l" aria-hidden="true"></div><div class="cc-fade cc-fade--r" aria-hidden="true"></div>
    </div>
    <div class="cc-caption" aria-live="off" aria-atomic="true">${n ? caption(slides[0]) : ""}</div>
    <div class="cc-dots" role="group" aria-label="Choose a slide">${slides.map((s, i) =>
      `<button class="cc-dot" type="button" data-i="${i}" aria-label="Slide ${i + 1} of ${n}: ${esc(s.title)}"${i ? "" : ` aria-current="true"`}></button>`).join("")}</div>
  </section>`;
}

export function mountCarousel(root, SL) {
  const N = SL.length;
  if (!root || !N) return () => {};
  const stage = root.querySelector(".cc-stage"), cardsEl = root.querySelector(".cc-cards"), screen = root.querySelector(".cc-screen");
  const playBtn = root.querySelector(".cc-play"), toggle = root.querySelector(".cc-toggle");
  const capBox = root.querySelector(".cc-caption"), dots = [...root.querySelectorAll(".cc-dot")];
  const thumb = (s) => s.type === "video" ? s.poster : s.src;

  let geo;
  const setGeo = () => {
    /* fit: the room below the header (and above the tab bar on phones) against the phone + the caption and dots below it
       + the padding */
    const phone = PHONE.matches, head = document.querySelector(".shell-head")?.offsetHeight || 148;
    const pad = 2 * Math.min(40, Math.max(16, 0.035 * window.innerHeight));   // the page's padding top + bottom (page.css --about-pad)
    const room = window.innerHeight - head - (phone ? 53 : 0) - pad - EXTRA, base = phone ? 500 : 600;
    /* on laptops it shrinks as far as needed (to 60%) so the dots are always on screen; phones may scroll below 80% */
    geo = geometry(phone, Math.max(phone ? 0.8 : 0.6, Math.min(1, room / base)));
    root.style.setProperty("--cc-pw", `${geo.PW}px`); root.style.setProperty("--cc-ph", `${geo.PH}px`);
    root.style.setProperty("--cc-bezel", `${geo.BEZEL}px`); root.style.setProperty("--cc-r", `${geo.RADIUS}px`);
  };
  setGeo();

  let p = 0, target = 0, settled = null, raf = 0;
  let paused = RM.matches, hover = false, focused = false, inView = true, drag = null;
  let elapsed = 0, tickRaf = 0, lastT = 0, capIdx = 0;
  const cards = new Map(), screens = new Map(), videos = new Map();

  /* ---------- the slides' elements ---------- */
  const img = (src, alt) => { const i = document.createElement("img"); i.src = src; i.alt = alt; i.draggable = false; i.decoding = "async"; return i; };
  function card(k) {
    const el = document.createElement("div");
    el.className = "cc-card"; el.dataset.k = k;
    el.append(img(thumb(SL[mod(k, N)]), ""));
    cardsEl.append(el); cards.set(k, el);
    return el;
  }
  function screenSlide(k) {
    const s = SL[mod(k, N)], el = document.createElement("div");
    el.className = "cc-slide"; el.setAttribute("aria-hidden", "true");
    el.append(img(thumb(s), s.type === "image" ? s.alt || s.title : ""));
    screen.append(el); screens.set(k, el);
    return el;
  }
  /* one <video> per video slide, made when first needed with preload="none"; it starts loading once it's next to the
     centre, and plays only in the phone */
  function video(i) {
    let v = videos.get(i);
    if (v) return v;
    const s = SL[i];
    v = document.createElement("video");
    v.className = "cc-video"; v.muted = v.defaultMuted = true; v.playsInline = true; v.loop = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("disablepictureinpicture", "");
    v.preload = "none"; v.poster = s.poster || ""; v.src = s.src; v.setAttribute("aria-label", s.label || s.title);
    v.addEventListener("playing", () => v.classList.add("is-on"));
    v.addEventListener("play", sync); v.addEventListener("pause", sync);
    videos.set(i, v);
    return v;
  }
  const warm = (i) => { if (SL[i].type !== "video") return; const v = video(i); if (v.preload !== "auto") { v.preload = "auto"; v.load(); } };

  /* ---------- layout: every element from p ---------- */
  function layout() {
    const lo = Math.ceil(p - geo.reach), hi = Math.floor(p + geo.reach);
    for (const [k, el] of cards) if (k < lo || k > hi) { el.remove(); cards.delete(k); }
    for (let k = lo; k <= hi; k++) {
      const el = cards.get(k) || card(k), g = geo.at(k - p);
      el.style.width = `${g.w}px`; el.style.height = `${g.h}px`;
      el.style.transform = `translate3d(${g.x - g.w / 2}px,${-g.h / 2}px,0)`;
      el.style.borderRadius = `${g.r}px`; el.style.opacity = g.a; el.style.zIndex = g.z;
    }
    for (const [k, el] of screens) if (Math.abs(k - p) >= 1) { el.remove(); screens.delete(k); }
    for (let k = Math.floor(p); k <= Math.ceil(p); k++) {
      if (Math.abs(k - p) >= 1) continue;
      (screens.get(k) || screenSlide(k)).style.transform = `translate3d(${(k - p) * geo.screenW}px,0,0)`;
    }
  }

  /* ---------- settling on a slide, and leaving it ---------- */
  const current = () => (settled === null ? null : mod(settled, N));
  function settle() {
    settled = p = target; layout();
    const i = current(), s = SL[i], el = screens.get(settled);
    el.removeAttribute("aria-hidden");
    el.setAttribute("role", "group"); el.setAttribute("aria-roledescription", "slide"); el.setAttribute("aria-label", `${i + 1} of ${N}`);
    if (s.type === "video") { warm(i); el.append(video(i)); }
    warm(mod(i - 1, N)); warm(mod(i + 1, N));
    elapsed = 0;
    sync();
  }
  function unsettle() {
    if (settled === null) return;
    const i = current(), v = videos.get(i);
    if (v) { v.pause(); v.classList.remove("is-on"); v.remove(); try { v.currentTime = 0; } catch {} }
    const el = screens.get(settled);
    if (el) { el.setAttribute("aria-hidden", "true"); el.removeAttribute("role"); el.removeAttribute("aria-roledescription"); el.removeAttribute("aria-label"); }
    settled = null;
    if (RM.matches) paused = true;        // reduced motion: every video waits for its own Play
    sync();
  }

  /* ---------- moving ---------- */
  function go(t) {
    t = Math.round(t);
    cancelAnimationFrame(raf); raf = 0;
    if (t !== settled) unsettle();
    target = t; showCaption(mod(t, N));
    const from = p;
    if (from === t || RM.matches) { p = t; settle(); return; }
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / DUR);
      p = from + (t - from) * easeOut(k); layout();
      if (k < 1) raf = requestAnimationFrame(step); else { raf = 0; settle(); }
    };
    raf = requestAnimationFrame(step);
  }
  const by = (d) => go(target + d);
  const toSlide = (j) => { let d = mod(j - mod(target, N), N); if (d > N / 2) d -= N; by(d); };

  /* ---------- the caption (crossfades) and the dots ---------- */
  function showCaption(i) {
    dots.forEach((d, j) => (j === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
    if (i === capIdx) return;
    capIdx = i;
    const t = document.createElement("template"); t.innerHTML = caption(SL[i]);
    const next = t.content.firstElementChild, old = [...capBox.children];
    if (RM.matches) { capBox.replaceChildren(next); return; }
    next.classList.add("is-in"); capBox.append(next);
    requestAnimationFrame(() => requestAnimationFrame(() => next.classList.remove("is-in")));
    old.forEach((o) => { o.classList.add("is-out"); setTimeout(() => o.remove(), 320); });
  }

  /* ---------- play / pause, autoplay ---------- */
  const autoOK = () => !paused && !RM.matches && !hover && !focused && inView && !document.hidden && settled !== null && !drag;
  function sync() {
    const i = current(), s = i === null ? null : SL[i], v = s?.type === "video" ? videos.get(i) : null;
    const play = !!v && !paused && inView && !document.hidden;
    if (v) { if (play) { if (v.paused && !v.blocked) v.play().catch((e) => { if (e?.name === "NotAllowedError") { v.blocked = true; sync(); } }); } else if (!v.paused) v.pause(); }
    playBtn.hidden = !v || (play && !v.blocked);      // also shown if the browser refused to autoplay it
    /* the toggle: the slideshow (and its videos); with reduced motion there's no slideshow, so it's the video's, on videos only */
    const rm = RM.matches;
    toggle.hidden = rm && !v;
    toggle.innerHTML = paused ? ICON.play : ICON.pause;
    toggle.setAttribute("aria-label", `${paused ? "Play" : "Pause"} ${rm ? "video" : "slideshow"}`);
    capBox.setAttribute("aria-live", autoOK() ? "off" : "polite");
    if (autoOK() && !tickRaf) { lastT = performance.now(); tickRaf = requestAnimationFrame(tick); }
  }
  /* the slideshow's clock: counts only while autoplay may run (and, for a video, while it is actually playing) */
  function tick(now) {
    tickRaf = 0;
    if (!autoOK()) return;
    const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    const i = current(), s = SL[i];
    let limit = IMAGE_S;
    if (s.type === "video") {
      const v = videos.get(i);
      if (v && !v.error && !v.blocked) {          // (a video that failed or was refused counts like a photo)
        limit = Number.isFinite(v.duration) && v.duration > 0 ? Math.min(VIDEO_MAX_S, v.duration - 0.15) : VIDEO_MAX_S;
        if (!v.paused && v.readyState >= 3) elapsed += dt;
      } else { limit = IMAGE_S; elapsed += dt; }
    } else elapsed += dt;
    if (elapsed >= limit) { by(1); return; }
    tickRaf = requestAnimationFrame(tick);
  }

  /* ---------- input ---------- */
  const on = (el, type, fn, opt) => { el.addEventListener(type, fn, opt); offs.push(() => el.removeEventListener(type, fn, opt)); };
  const offs = [];
  on(playBtn, "click", () => { paused = false; const v = videos.get(current()); if (v) v.blocked = false; sync(); });
  on(toggle, "click", () => { paused = !paused; sync(); });
  dots.forEach((d) => on(d, "click", () => toSlide(+d.dataset.i)));
  on(stage, "keydown", (e) => {
    if (e.target !== stage) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); by(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); by(1); }
  });
  /* drag / swipe (vertical swipes still scroll the page: touch-action pan-y); a press that doesn't move is a click on a card */
  on(stage, "pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("button")) return;
    cancelAnimationFrame(raf); raf = 0;
    drag = { id: e.pointerId, x0: e.clientX, p0: p, moved: false, el: e.target, lx: e.clientX, lt: e.timeStamp, v: 0 };
    stage.setPointerCapture?.(e.pointerId);
  });
  on(stage, "pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; unsettle(); stage.classList.add("is-dragging"); }
    if (!drag.moved) return;
    const dt = e.timeStamp - drag.lt;
    if (dt > 0) { drag.v = 0.7 * ((e.clientX - drag.lx) / dt) + 0.3 * drag.v; drag.lx = e.clientX; drag.lt = e.timeStamp; }
    p = drag.p0 - dx / geo.step; layout();
  });
  const release = (e, cancelled) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; stage.classList.remove("is-dragging");
    if (!d.moved) {
      const c = !cancelled && d.el.closest?.(".cc-card");
      go(c ? +c.dataset.k : target);
      return;
    }
    const dx = e.clientX - d.x0, base = Math.round(d.p0);
    let t = Math.round(p - (d.v * 150) / geo.step);                     // a flick carries on a little
    if (t === base && Math.abs(dx) > 30) t = base + (dx < 0 ? 1 : -1);   // a short, deliberate drag still turns one
    go(Math.max(base - 3, Math.min(base + 3, t)));
  };
  on(stage, "pointerup", (e) => release(e, false));
  on(stage, "pointercancel", (e) => release(e, true));
  on(stage, "lostpointercapture", (e) => release(e, true));
  /* pause on hover (a mouse over it) and on keyboard focus inside it */
  on(root, "pointerenter", (e) => { if (e.pointerType === "mouse") { hover = true; sync(); } });
  on(root, "pointerleave", (e) => { if (e.pointerType === "mouse") { hover = false; sync(); } });
  const focusCheck = () => { const a = document.activeElement; focused = !!a && root.contains(a) && a.matches(":focus-visible"); sync(); };
  on(root, "focusin", focusCheck);
  on(root, "focusout", () => setTimeout(focusCheck));
  on(document, "visibilitychange", sync);
  const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; sync(); }, { threshold: 0.25 });
  io.observe(stage);
  const onPhone = () => { setGeo(); layout(); };
  on(window, "resize", onPhone);
  const onRM = () => { if (RM.matches) paused = true; sync(); };
  PHONE.addEventListener("change", onPhone); RM.addEventListener("change", onRM);

  layout(); settle();

  return () => {
    cancelAnimationFrame(raf); cancelAnimationFrame(tickRaf);
    offs.forEach((f) => f()); io.disconnect();
    PHONE.removeEventListener("change", onPhone); RM.removeEventListener("change", onRM);
    for (const v of videos.values()) { v.pause(); v.removeAttribute("src"); v.load(); }
    videos.clear();
  };
}
