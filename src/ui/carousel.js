import { esc } from "./html.js";

/* ---------- About: the iPad carousel (Figma "About — iPad landscape carousel", 3090:12584) ----------
   A landscape iPad in the middle shows the current slide (a photo, the video wall, or a placeholder); behind it, three
   cards a side show the slides before and after it, as posters. Phones get a portrait iPhone instead, with one slim
   card a side and their own media and layouts (phoneMedia / phoneLayout in the content). The slides loop: card k shows slide
   k mod N, so with five slides the outer cards (three a side) repeat. Everything is laid out from one number, p (which card is centred;
   fractional while it moves), so a drag, a click on a card, the arrow keys, the dots and autoplay all move the same way.
   Inside the iPad the screen swipes one screen-width per slide, while the cards outside slide and grow in behind it.
   (The phone-stack version before it is tagged about-phone-carousel in git.)

   Content: CAROUSEL in src/content/about.js. Styles: .cc in src/styles/page.css. */

const RM = matchMedia("(prefers-reduced-motion: reduce)");
const PHONE = matchMedia("(max-width: 768px)");
const EXTRA = 161;                     // px of height besides the iPad and the page padding: the stage's 24 above + 32 below, caption 69, 20 + 8 dots, 8 spare
/* phones: the iPhone is sized from the height left (page.css keeps these in step):
   100svh − header − the gap above it (--content-top 40 + the stage's 16) − the 16 below it − caption 62 (30 + 8 + 24)
   − dots 24 (16 + 8) − the tab bar − 24 px; at 300:620, and no wider than the window − 48 */
const PHONE_ABOVE = 16, PHONE_BELOW = 16, PHONE_CAPTION = 62, PHONE_DOTS = 24, PHONE_SPARE = 24, PHONE_MIN_H = 240;
/* the small viewport height (100svh: the browser's toolbars showing), measured; innerHeight where svh isn't supported */
const svh = () => {
  const d = document.createElement("div");
  d.style.cssText = "position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
  document.body.append(d);
  const h = d.offsetHeight; d.remove();
  return h || window.innerHeight;
};
const DUR = 500;                       // ms, a slide change
const STAY = { image: 5, wall: 12, bento: 8, plates: 6, placeholder: 4 };   // s, how long each kind of slide stays when autoplaying
/* the scroll wheel / trackpad: scrolling up shows the next slide (flip this to make scrolling down the next one).
   Sideways trackpad swipes always go: swipe left = next */
const SCROLL_UP_IS_NEXT = true;
const WHEEL_STEP = 40;        // px of scrolling (in one direction) that turns one slide
const WHEEL_COOLDOWN = 250;   // ms after the slide's animation before another gesture can turn one
const WHEEL_GAP = 160;        // ms without wheel events that ends a gesture
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const mod = (a, n) => ((a % n) + n) % n;

/* sizes in px. Laptop: iPad 680×480, an even 16 px bezel (a 5 px #596380 rim + 11 px of navy), 36 px outside radius,
   22 px screen radius; cards 0.62 × the iPad's width (422), 74 / 66 / 58% of its height, each showing 120 / 105 / 85 px
   beyond the next one in. Phones (Figma "About — Phone · Achievements", 3119:12384): a portrait iPhone 300×620, a 10 px
   navy bezel (no rim), 48 px outside radius, 38 px screen radius; one card a side, 120 wide, 78% of its height, 24 px
   radius, showing 40 px beyond the phone, at 80% opacity.
   fit (≤ 1) shrinks it all when the window is too short (or, on phones, too narrow) to show the device and its caption */
function geometry(phone, fit = 1) {
  let PW, PH, s, BEZEL, RIM, RADIUS, SCREEN_R, CW, CARD_R, stack;
  if (phone) {   // fit: the iPhone's scale, any size (1 = the Figma's 300×620)
    PW = Math.round(300 * fit); PH = Math.round(620 * fit); s = PW / 300;
    BEZEL = Math.max(6, Math.round(10 * s)); RIM = 0; RADIUS = Math.round(48 * s); SCREEN_R = Math.round(38 * s);
    CW = Math.round(120 * s); CARD_R = Math.round(24 * s);
  } else {
    PW = Math.round(680 * fit); PH = Math.round(PW * 480 / 680); s = PW / 680;
    BEZEL = Math.max(8, Math.round(16 * s)); RIM = Math.max(3, Math.round(5 * s));
    RADIUS = Math.max(18, Math.round(36 * s)); SCREEN_R = Math.max(11, Math.round(22 * s));
    CW = Math.round(0.62 * PW); CARD_R = Math.max(12, Math.round(18 * s));
    stack = [[120, 0.74], [105, 0.66], [85, 0.58]];
  }
  /* the table at whole offsets 0, 1, 2, …: x of the centre, width, height, corner radius, opacity. 0 = the device's
     screen (hidden behind it), one past the last card = where cards fade in from / out to */
  const T = [{ x: 0, w: PW - 2 * BEZEL, h: PH - 2 * BEZEL, r: SCREEN_R, a: 1 }];
  if (phone) T.push({ x: PW / 2 + 40 - CW / 2, w: CW, h: PH * 0.78, r: CARD_R, a: 0.8 });
  else {
    let edge = PW / 2;
    for (const [peek, k] of stack) { edge += peek * s; T.push({ x: edge - CW / 2, w: CW, h: PH * k, r: CARD_R, a: 1 }); }
  }
  const last = T[T.length - 1], prev = T[T.length - 2];
  T.push({ x: last.x + (last.x - prev.x) * 0.8, w: CW, h: last.h * 0.92, r: CARD_R, a: 0 });
  const at = (o) => {
    const a = Math.min(Math.abs(o), T.length - 1), i = Math.min(Math.floor(a), T.length - 2), f = a - i, A = T[i], B = T[i + 1];
    const l = (u, v) => u + (v - u) * f;
    return { x: Math.sign(o) * l(A.x, B.x), w: l(A.w, B.w), h: l(A.h, B.h), r: l(A.r, B.r), a: l(A.a, B.a), z: 100 - Math.round(a * 10) };
  };
  /* step: px of dragging per slide (on phones most of a screen-width, as a swipe across the screen feels like one slide).
     The edge fades (laptop): 240 px each, their inner edges 420 px either side of the centre, as in the Figma */
  return { PW, PH, BEZEL, RIM, RADIUS, SCREEN_R, s, sides: T.length - 2, at, reach: T.length - 1,
    step: phone ? Math.round(T[0].w * 0.8) : T[1].x, screenW: T[0].w, fadeX: Math.round(PW / 2 + 80 * s), fadeW: Math.round(240 * s) };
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
      <div class="cc-ipad">
        <div class="cc-screen"></div>
        <img class="cc-camera" src="/assets/about-me/ipad-camera.svg" alt="" aria-hidden="true" draggable="false">
        <span class="cc-island" aria-hidden="true"></span>
        <button class="cc-play" type="button" aria-label="Play videos" hidden>${ICON.play}</button>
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
  const thumbOf = (s) => (s.type === "wall" ? s.poster : s.src);
  /* the slides as this screen shows them: on phones each slide's phoneMedia over it, and its phoneLayout as layout.
     Elements are only made from VS, so only this mode's pictures are ever requested */
  let geo, phone = null, VS = SL;
  const setGeo = () => {
    phone = PHONE.matches;
    VS = phone ? SL.map((s) => ({ ...s, ...(s.phoneMedia || {}), layout: s.phoneLayout || null })) : SL;
    /* fit: the room below the header (and above the tab bar on phones) against the device + the caption and dots below
       it + the padding */
    const head = document.querySelector(".shell-head")?.offsetHeight || 148;
    const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--content-top")) || 0;
    if (phone) {
      /* the tab bar as drawn (its height + the home-indicator inset) */
      const tab = document.getElementById("nav")?.offsetHeight || 53;
      const h = svh() - head - top - PHONE_ABOVE - PHONE_BELOW - PHONE_CAPTION - PHONE_DOTS - tab - PHONE_SPARE;
      const w = Math.min(Math.max(PHONE_MIN_H, h) * 300 / 620, window.innerWidth - 48);
      geo = geometry(true, w / 300);
    } else {
      const pad = top + Math.min(40, Math.max(16, 0.035 * window.innerHeight));   // the page's padding top (page.css --content-top) + bottom (--about-pad)
      const room = window.innerHeight - head - pad - EXTRA;
      /* it shrinks as far as needed (to 60%) so the dots are always on screen */
      geo = geometry(false, Math.max(0.6, Math.min(1, room / 480)));
    }
    root.style.setProperty("--cc-s", geo.s);
    root.style.setProperty("--cc-pw", `${geo.PW}px`); root.style.setProperty("--cc-ph", `${geo.PH}px`);
    root.style.setProperty("--cc-bezel", `${geo.BEZEL}px`); root.style.setProperty("--cc-rim", `${geo.RIM}px`);
    root.style.setProperty("--cc-r", `${geo.RADIUS}px`); root.style.setProperty("--cc-sr", `${geo.SCREEN_R}px`);
    root.style.setProperty("--cc-fade-x", `${geo.fadeX}px`); root.style.setProperty("--cc-fade-w", `${geo.fadeW}px`);
  };
  setGeo();

  let p = 0, target = 0, settled = null, raf = 0;
  let paused = RM.matches, hover = false, focused = false, inView = true, drag = null;
  let elapsed = 0, tickRaf = 0, lastT = 0, capIdx = 0;
  const cards = new Map(), screens = new Map(), videos = new Map();

  /* ---------- the slides' elements ---------- */
  const img = (src, alt) => { const i = document.createElement("img"); i.src = src; i.alt = alt; i.draggable = false; i.decoding = "async"; return i; };
  /* a placeholder: light blue, a dashed brand-blue border inside, the label in the middle */
  const placeholder = (s) => { const el = document.createElement("div"); el.className = "cc-ph"; el.innerHTML = `<span class="cc-ph-label">${esc(s.label || "")}</span>`; return el; };
  /* the Achievements bento (Figma 3110:12617): one tile per achievement, a caps label top left, the event bottom left and
     a medal top right (Fluent Emoji 3D, decorative). Sized in container units, so the same markup is the live slide and
     the static side-card poster. Static: no entrance animation */
  const TIERS = [["winner", "Winner", "1st"], ["runnerUp", "Runner-up", "2nd"], ["mention", "Honorable mention", "3rd"]];
  const bento = (s) => {
    const el = document.createElement("ul");
    el.className = `cc-bento${s.layout === "portrait" ? " cc-bento--portrait" : ""}`; el.setAttribute("aria-label", "Hackathon results");
    el.innerHTML = TIERS.map(([key, label, medal]) => (s.items[key] || []).map((name) =>
      `<li class="cc-tile cc-tile--${key}"><span class="cc-tile-label">${esc(label)}</span>` +
      `<span class="cc-tile-name">${esc(name)}</span><img class="cc-medal" src="/assets/icons/medals/${medal}-place.png" alt="" draggable="false" decoding="async"></li>`).join("")).join("");
    return el;
  };
  /* the food & plating rows (Figma 3122:12404): three rows filling the screen (8 px padding and gaps, in container units
     of the screen, so it scales onto the side cards and the phone), each a third of the height. Tiles are as tall as
     their row and 1.2–1.5× as wide (TILE_W, cycled with a different offset per row), the photo cropped to fill them.
     Each row's tiles are written twice, so sliding the track by half its width loops seamlessly; page.css runs that
     only in the settled slide (.is-live), pauses it on hover and leaves the rows still with reduced motion or on a card */
  const TILE_W = [1.3, 1.45, 1.2, 1.38, 1.25, 1.5, 1.32];
  const plates = (s, live) => {
    const el = document.createElement("div");
    el.className = `cc-plates${s.layout === "portrait" ? " cc-plates--portrait" : ""}`;
    if (live) { el.setAttribute("role", "img"); el.setAttribute("aria-label", s.label || s.title); } else el.setAttribute("aria-hidden", "true");
    s.rows.forEach((r, ri) => {
      const row = document.createElement("div"), track = document.createElement("div");
      row.className = "cc-prow"; track.className = `cc-ptrack cc-ptrack--${r.dir === "right" ? "right" : "left"}`;
      track.style.setProperty("--dur", `${r.dur || 45}s`);
      for (let copy = 0; copy < 2; copy++) r.photos.forEach((src, j) => {
        const t = document.createElement("div");
        t.className = "cc-ptile"; t.style.setProperty("--ar", TILE_W[(j + ri * 2) % TILE_W.length]);
        t.append(img(src, "")); track.append(t);
      });
      row.append(track); el.append(row);
    });
    return el;
  };
  /* what a card shows: the slide's picture, or its poster, or the placeholder, or the bento, or the plates */
  const thumb = (s) => (s.type === "placeholder" ? placeholder(s) : s.type === "bento" ? bento(s) : s.type === "plates" ? plates(s, false) : img(thumbOf(s), ""));
  function card(k) {
    const el = document.createElement("div");
    el.className = "cc-card"; el.dataset.k = k;
    el.append(thumb(VS[mod(k, N)]));
    cardsEl.append(el); cards.set(k, el);
    return el;
  }
  /* in the screen: the photo; or the wall (a cell per video, showing its poster until the video plays over it; on phones
     placed by the slide's phoneLayout grid areas, video n in area "vn"); or the bento; or the placeholder */
  function screenSlide(k) {
    const s = VS[mod(k, N)], el = document.createElement("div");
    el.className = "cc-slide"; el.setAttribute("aria-hidden", "true");
    if (s.type === "wall") {
      const wall = document.createElement("div");
      wall.className = "cc-wall"; wall.dataset.cols = s.videos.length; wall.style.setProperty("--cols", s.videos.length);
      wall.setAttribute("role", "img"); wall.setAttribute("aria-label", s.label || s.title);
      if (s.layout) { wall.dataset.areas = ""; wall.style.gridTemplateAreas = s.layout; }
      s.videos.forEach((v, j) => {
        const c = document.createElement("div"); c.className = "cc-cell";
        if (s.layout) c.style.gridArea = `v${j + 1}`;
        c.append(img(v.poster, "")); wall.append(c);
      });
      el.append(wall);
    } else if (s.type === "bento") el.append(bento(s));
    else if (s.type === "plates") el.append(plates(s, true));
    else if (s.type === "placeholder") el.append(placeholder(s));
    else el.append(img(s.src, s.alt || s.title));
    screen.append(el); screens.set(k, el);
    return el;
  }
  /* the wall's <video>s (one per cell), made when first needed with preload="none"; they start loading once the wall is
     next to the centre, and play only in the iPad, all together */
  function wallVideos(i) {
    let vs = videos.get(i);
    if (vs) return vs;
    vs = SL[i].videos.map((src) => {
      const v = document.createElement("video");
      v.className = "cc-video"; v.muted = v.defaultMuted = true; v.playsInline = true; v.loop = true;
      v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("disablepictureinpicture", ""); v.setAttribute("aria-hidden", "true");
      v.preload = "none"; v.poster = src.poster || ""; v.src = src.src;
      v.addEventListener("playing", () => v.classList.add("is-on"));
      v.addEventListener("play", sync); v.addEventListener("pause", sync);
      return v;
    });
    videos.set(i, vs);
    return vs;
  }
  const warm = (i) => { if (SL[i].type !== "wall") return; for (const v of wallVideos(i)) if (v.preload !== "auto") { v.preload = "auto"; v.load(); } };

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
    el.removeAttribute("aria-hidden"); el.classList.add("is-live");
    el.setAttribute("role", "group"); el.setAttribute("aria-roledescription", "slide"); el.setAttribute("aria-label", `${i + 1} of ${N}`);
    if (s.type === "wall") { warm(i); const cells = el.querySelectorAll(".cc-cell"); wallVideos(i).forEach((v, j) => cells[j]?.append(v)); }
    warm(mod(i - 1, N)); warm(mod(i + 1, N));
    elapsed = 0;
    sync();
  }
  function unsettle() {
    if (settled === null) return;
    const i = current();
    for (const v of videos.get(i) || []) { v.pause(); v.classList.remove("is-on"); v.remove(); try { v.currentTime = 0; } catch {} }
    const el = screens.get(settled);
    if (el) { el.classList.remove("is-live"); el.setAttribute("aria-hidden", "true"); el.removeAttribute("role"); el.removeAttribute("aria-roledescription"); el.removeAttribute("aria-label"); }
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
  const wallOf = (i) => (i !== null && SL[i].type === "wall" ? videos.get(i) || null : null);
  function sync() {
    const vs = wallOf(current());
    const play = !!vs && !paused && inView && !document.hidden;
    if (vs) for (const v of vs) {
      if (play) { if (v.paused && !vs.blocked) v.play().catch((e) => { if (e?.name === "NotAllowedError" && !vs.blocked) { vs.blocked = true; sync(); } }); }
      else if (!v.paused) v.pause();
    }
    playBtn.hidden = !vs || (play && !vs.blocked);    // also shown if the browser refused to autoplay them
    /* the toggle: the slideshow (and its videos); with reduced motion there's no slideshow, so it's the videos', on the wall only */
    const rm = RM.matches;
    toggle.hidden = rm && !vs;
    toggle.innerHTML = paused ? ICON.play : ICON.pause;
    toggle.setAttribute("aria-label", `${paused ? "Play" : "Pause"} ${rm ? "videos" : "slideshow"}`);
    capBox.setAttribute("aria-live", autoOK() ? "off" : "polite");
    if (autoOK() && !tickRaf) { lastT = performance.now(); tickRaf = requestAnimationFrame(tick); }
  }
  /* the slideshow's clock: counts only while autoplay may run (and, on the wall, while its videos are actually playing) */
  function tick(now) {
    tickRaf = 0;
    if (!autoOK()) return;
    const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    const i = current(), s = SL[i], vs = wallOf(i);
    const limit = STAY[s.type] ?? STAY.image;
    /* (if every video failed, or the browser refused to play them, the wall counts like a photo) */
    const live = vs && !vs.blocked && vs.some((v) => !v.error);
    if (!live || vs.some((v) => !v.paused && v.readyState >= 3)) elapsed += dt;
    if (elapsed >= limit) { by(1); return; }
    tickRaf = requestAnimationFrame(tick);
  }

  /* ---------- input ---------- */
  const on = (el, type, fn, opt) => { el.addEventListener(type, fn, opt); offs.push(() => el.removeEventListener(type, fn, opt)); };
  const offs = [];
  on(playBtn, "click", () => { paused = false; const vs = wallOf(current()); if (vs) vs.blocked = false; sync(); });
  on(toggle, "click", () => { paused = !paused; sync(); });
  dots.forEach((d) => on(d, "click", () => toSlide(+d.dataset.i)));
  on(stage, "keydown", (e) => {
    if (e.target !== stage) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); by(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); by(1); }
  });
  /* the scroll wheel and trackpad turn slides instead of scrolling the page, while the carousel is in view: one slide per
     gesture. Scrolling adds up until WHEEL_STEP, turns one slide, then locks for the animation + WHEEL_COOLDOWN. A trackpad
     keeps sending fading events after the fingers lift (inertia), so after the lock it stays locked while events keep
     coming (gaps under WHEEL_GAP) and keep fading; a pause, or a fresh push stronger than the fading tail, starts a new
     gesture. Touch screens send no wheel events, so swiping and page scrolling there are unchanged. Pinch-zoom (ctrl) is
     left alone. Turning a slide restarts the autoplay clock (settle()), and with reduced motion go() changes it instantly */
  let wAcc = 0, wLast = -Infinity, wLocked = false, wUntil = 0, wFloor = 0;
  on(window, "wheel", (e) => {
    if (e.ctrlKey || !inView || drag || !root.isConnected) return;
    const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;   // lines / pages → px
    const dx = e.deltaX * k, dy = e.deltaY * k;
    /* + = next: up (deltaY < 0) when SCROLL_UP_IS_NEXT; sideways, swipe left (deltaX > 0) */
    const d = Math.abs(dx) > Math.abs(dy) ? dx : (SCROLL_UP_IS_NEXT ? -dy : dy);
    if (!d) return;
    e.preventDefault();
    const now = e.timeStamp, gap = now - wLast, mag = Math.abs(d);
    wLast = now;
    if (wLocked) {
      const coasting = gap < WHEEL_GAP && mag <= wFloor * 2 + 4;
      wFloor = Math.min(wFloor, mag);
      if (now < wUntil || coasting) return;
      wLocked = false; wAcc = 0;
    }
    if (gap > WHEEL_GAP || Math.sign(d) !== Math.sign(wAcc)) wAcc = 0;
    wAcc += d;
    if (Math.abs(wAcc) < WHEEL_STEP) return;
    const dir = Math.sign(wAcc);
    wAcc = 0; wLocked = true; wFloor = mag; wUntil = now + (RM.matches ? 0 : DUR) + WHEEL_COOLDOWN;
    by(dir);
  }, { passive: false });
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
  /* crossing 768 px swaps the device and the media: every card and screen slide is rebuilt from the new mode's slides */
  const onPhone = () => {
    const was = phone;
    setGeo();
    if (phone === was) { layout(); return; }
    cancelAnimationFrame(raf); raf = 0; drag = null; stage.classList.remove("is-dragging");
    unsettle();
    for (const el of cards.values()) el.remove(); cards.clear();
    for (const el of screens.values()) el.remove(); screens.clear();
    layout(); settle();
  };
  on(window, "resize", onPhone);
  const onRM = () => { if (RM.matches) paused = true; sync(); };
  PHONE.addEventListener("change", onPhone); RM.addEventListener("change", onRM);

  layout(); settle();

  return () => {
    cancelAnimationFrame(raf); cancelAnimationFrame(tickRaf);
    offs.forEach((f) => f()); io.disconnect();
    PHONE.removeEventListener("change", onPhone); RM.removeEventListener("change", onRM);
    for (const vs of videos.values()) for (const v of vs) { v.pause(); v.removeAttribute("src"); v.load(); }
    videos.clear();
  };
}
