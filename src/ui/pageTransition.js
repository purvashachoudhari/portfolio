import { reduce } from "../utils.js";

/* a reusable sky splash between the island and a section page:
     const t = createSplashTransition({ name: "Work", sky: ["#2A6AA4", "#3373AD"] });
     await t.enter(panel, { heading });  await t.leave(panel);
   The splash sky is the page's own background gradient, so it hands straight over to the page.
   enter: sky wipes in with drifting clouds (0–0.35 s), the name rises in letter by letter with a line drawn under it
          (0.2–0.8 s), then the clouds part and the name (still white) glides into the page heading while the page's
          content slides up in (0.8–1.2 s).
   leave: the reverse — the content slides away, the clouds close and the name grows back to the centre (0.4 s),
          then the sky fades to the island (0.3 s).
   With reduced motion it's a 250 ms crossfade. The island itself never moves.
   ANIMATE = false switches it all off for now: pages open and close instantly (the splash never runs). */
export const ANIMATE = false;

/* ---------- tuning (ms) ---------- */
export const SPLASH = {
  wipe: 350,                 // a) sky in
  lettersAt: 200, letterMs: 440, stagger: 40,   // b) name
  lineAt: 380, lineMs: 420,
  partAt: 800, partMs: 400,  // c) clouds part, name glides into the heading, content slides in
  closeMs: 400, fadeMs: 300, // leave
  reducedMs: 250
};
const EASE = "cubic-bezier(.65,0,.35,1)";   // smooth ease-in-out
const OUT = "cubic-bezier(.22,1,.36,1)";

const anim = (el, frames, opts) => el.animate(frames, { fill: "both", easing: EASE, ...opts });
const done = (list) => Promise.all(list.map((a) => a.finished.catch(() => {})));

/* three cloud layers, each split into a left and a right half so they can part and close */
const CLOUD_LAYERS = 3;
function build(name, sky, text) {
  const el = document.createElement("div");
  el.className = "splash"; el.hidden = true; el.setAttribute("aria-hidden", "true");
  el.style.setProperty("--sky-a", sky[0]); el.style.setProperty("--sky-b", sky[1]); el.style.setProperty("--splash-text", text);
  const halves = () => ["l", "r"].map((s) => `<div class="cloud-half cloud-${s}"><div class="cloud-drift"></div></div>`).join("");
  el.innerHTML = `<div class="splash-sky"></div>${Array.from({ length: CLOUD_LAYERS }, (_, i) => `<div class="cloud-layer cloud-layer-${i + 1}">${halves()}</div>`).join("")}
    <div class="splash-title"><div class="splash-word">${[...name.toUpperCase()].map((c) => `<span>${c === " " ? "&nbsp;" : c}</span>`).join("")}</div><div class="splash-line"></div></div>`;
  document.body.appendChild(el);
  return el;
}

export function createSplashTransition({ name, sky = ["#2A6AA4", "#3373AD"], text = "#FFFFFF" }) {
  const el = build(name, sky, text);
  const skyEl = el.querySelector(".splash-sky"), title = el.querySelector(".splash-title"), word = el.querySelector(".splash-word");
  const letters = [...word.children], line = el.querySelector(".splash-line");
  const lefts = [...el.querySelectorAll(".cloud-l")], rights = [...el.querySelectorAll(".cloud-r")];
  let running = [];
  const reset = () => { running.forEach((a) => a.cancel()); running = []; };
  const crossfade = async (panel, show) => {
    panel.hidden = false;
    running = [anim(panel, [{ opacity: show ? 0 : 1 }, { opacity: show ? 1 : 0 }], { duration: SPLASH.reducedMs })];
    await done(running); reset(); panel.hidden = !show;
  };
  /* the page's heading (on screen) and everything else in the page body, which slides in/out around it */
  const target = (panel, heading = panel.querySelector(".page-body h1")) => {
    const r = heading?.getBoundingClientRect();
    if (!r || !r.height || r.bottom < 0) return null;
    return { heading, rest: [...panel.querySelectorAll(".page-body > *")].filter((c) => !c.contains(heading)) };
  };
  /* where the splash name lands so it sits exactly on the heading (same font, scaled from the top left) */
  const landing = (heading) => {
    const h = heading.getBoundingClientRect(), w = word.getBoundingClientRect();
    const k = parseFloat(getComputedStyle(heading).fontSize) / parseFloat(getComputedStyle(word).fontSize);
    return `translate(${h.left - w.left}px,${h.top - w.top}px) scale(${k})`;
  };

  async function enter(panel, { heading = null, instant = false } = {}) {
    reset();
    if (instant || !ANIMATE) { panel.hidden = false; return; }
    if (reduce) return crossfade(panel, true);
    const S = SPLASH, run = (a) => (running.push(a), a);
    /* the page is laid out (but invisible) under the splash, so the name knows where to land;
       it's fully opaque before the sky clears, so the island never shows through */
    panel.hidden = false; run(anim(panel, [{ opacity: 0 }, { opacity: 1 }], { delay: S.partAt, duration: S.partMs * 0.4 }));
    el.hidden = false;
    const t = target(panel, heading || undefined);
    /* a) sky wipes up and fades in */
    run(anim(el, [{ opacity: 0, clipPath: "inset(100% 0 0 0)" }, { opacity: 1, clipPath: "inset(0% 0 0 0)" }], { duration: S.wipe }));
    /* b) letters rise in, blur to sharp, staggered; the line draws under them */
    letters.forEach((l, i) => run(anim(l, [{ opacity: 0, transform: "translateY(.35em)", filter: "blur(10px)" }, { opacity: 1, transform: "none", filter: "blur(0px)" }], { delay: S.lettersAt + i * S.stagger, duration: S.letterMs, easing: OUT })));
    run(anim(line, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { delay: S.lineAt, duration: S.lineMs }));
    /* c) clouds part; the sky (identical to the page's) clears; the name glides into the heading, staying white */
    lefts.forEach((c) => run(anim(c, [{ transform: "none", opacity: 1 }, { transform: "translateX(-70%)", opacity: 0 }], { delay: S.partAt, duration: S.partMs })));
    rights.forEach((c) => run(anim(c, [{ transform: "none", opacity: 1 }, { transform: "translateX(70%)", opacity: 0 }], { delay: S.partAt, duration: S.partMs })));
    run(anim(skyEl, [{ opacity: 1 }, { opacity: 0 }], { delay: S.partAt + S.partMs * 0.4, duration: S.partMs * 0.6 }));
    if (t) {
      run(anim(t.heading, [{ opacity: 0 }, { opacity: 0 }], { duration: S.partAt + S.partMs }));   // the heading takes over as the splash goes
      run(anim(line, [{ opacity: 1 }, { opacity: 0 }], { delay: S.partAt, duration: S.partMs * 0.5 }));
      run(anim(title, [{ transform: "none" }, { transform: landing(t.heading) }], { delay: S.partAt, duration: S.partMs }));
      t.rest.forEach((r) => run(anim(r, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { delay: S.partAt + S.partMs * 0.45, duration: S.partMs * 0.55, easing: OUT })));
    } else run(anim(title, [{ opacity: 1 }, { opacity: 0 }], { delay: S.partAt, duration: S.partMs }));
    await done(running);
    el.hidden = true; reset();
  }

  async function leave(panel) {
    reset();
    if (!ANIMATE) { panel.hidden = true; return; }
    if (reduce) return crossfade(panel, false);
    const S = SPLASH, run = (a) => (running.push(a), a);
    el.hidden = false;
    const t = target(panel);
    /* the content slides away, the clouds close, the name grows back from the heading to the centre */
    run(anim(skyEl, [{ opacity: 0 }, { opacity: 1 }], { duration: S.closeMs * 0.4 }));
    lefts.forEach((c) => run(anim(c, [{ transform: "translateX(-70%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: S.closeMs })));
    rights.forEach((c) => run(anim(c, [{ transform: "translateX(70%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: S.closeMs })));
    if (t) {
      run(anim(t.heading, [{ opacity: 0 }, { opacity: 0 }], { duration: S.closeMs }));
      t.rest.forEach((r) => run(anim(r, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(24px)" }], { duration: S.closeMs * 0.4 })));
      run(anim(line, [{ opacity: 0 }, { opacity: 1 }], { delay: S.closeMs * 0.5, duration: S.closeMs * 0.5 }));
      run(anim(title, [{ transform: landing(t.heading) }, { transform: "none" }], { duration: S.closeMs }));
    } else run(anim(title, [{ opacity: 0 }, { opacity: 0 }], { duration: S.closeMs }));
    await done(running);
    /* then the sky fades to the island */
    panel.hidden = true;
    const fade = anim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: S.fadeMs }); running.push(fade);
    await done([fade]);
    el.hidden = true; reset();
  }

  return { enter, leave };
}
