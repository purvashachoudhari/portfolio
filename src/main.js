import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/hud.css";
import "./styles/nav.css";
import "./styles/page.css";
import "./styles/cases/mera.css";
import "./styles/cases/dining.css";
import "./styles/cases/etc.css";
import "./styles/cases/grateful.css";
import "./styles/feedback.css";
import "./styles/cursorChip.css";
import "./analytics.js";
import { initRouter } from "./router.js";
import { ui } from "./state.js";
import { setNav } from "./ui/nav.js";
import * as shell from "./ui/shell.js";
import "./ui/story.js";
import { FEEDBACK_ON } from "./content/site.js";
/* the Feedback tab: only once its Apps Script URL is set (FEEDBACK_URL, src/content/site.js) */
if (FEEDBACK_ON) import("./ui/feedback.js").catch((e) => console.error(e));

/* the landing's preloader (src/scene/preloader.js): only on / (html.is-loading, set in index.html), started first so the
   runner loads before anything else */
const preloader = document.documentElement.classList.contains("is-loading")
  ? import("./scene/preloader.js").catch((e) => { console.error(e); return null; })
  : null;
/* clears the preloader: its Get set / Go sequence and lift, or straight away if it failed to load.
   onLift: as it starts to leave; onUI: as the hero and HUD fade in */
async function endPreloader(hooks) {
  const p = await preloader;
  if (p) return p.go(hooks);
  document.getElementById("preloader")?.remove();
  document.documentElement.classList.remove("is-loading", "ui-hidden", "intro");
  hooks.onLift?.(); hooks.onUI?.();
}
/* the hero starts typing (src/ui/hero.js) */
const heroGo = () => document.dispatchEvent(new Event("scene:revealed"));

/* app shell: routes between the 3D island (/) and the inner pages. The island (three.js + the scene) is a separate
   chunk, loaded only on / or when Island is clicked from a page. */
let island = null;
function bootIsland({ fromPage }) {
  island ??= import("./scene/island.js").then(async (m) => {
    if (fromPage) m.skipIntroNow();   // arriving from a page: no long fly-in
    await m.firstFrame;               // the finished scene, on the camera's start shot
    if (preloader) await endPreloader({ onLift: m.begin, onUI: heroGo });   // the camera moves as the black lifts
    else { m.begin(); heroGo(); }
    return m;
  }).catch(async (e) => {   // no WebGL: the island's own fallback message shows once the preloader is out of its way
    console.error(e);
    if (preloader) await endPreloader({ onUI: heroGo }); else heroGo();
    return null;
  });
  return island;
}

const NAV_KEY = { island: "island", work: "work", case: "work", playground: "playground", resume: "resume", about: "about", notfound: null };
let shown = null, busy = false, queued = null;

async function go(to, opts) {
  /* the nav pill's selection follows the route, at once: before any transition starts (and even if this one has to wait
     for the one in progress), so a click, Back or Forward moves the one highlight straight to its new item */
  setNav(NAV_KEY[to.name]);
  if (busy) { queued = [to, opts]; return; }
  busy = true;
  try {
    const from = shown;
    if (opts.initial) {
      if (to.name === "island") bootIsland({ fromPage: false });
      else shell.show(to);
    } else if (to.name === "island") {
      if (from && from.name !== "island") {
        ui.covered = false;   // let the island draw (its first frame, or resume) under the sheet before it drops away
        const m = await bootIsland({ fromPage: true });
        await shell.leave(() => m?.resume());
      }
    } else if (!from || from.name === "island") await shell.enter(to);
    else if (from.path !== to.path) await shell.swap(from, to, opts);   // the nav stays put; its highlight glides
    shown = to;
  } finally { busy = false; }
  /* the address moved on while animating (fast clicks, Back mid-transition): catch up to the latest */
  if (queued) { const [t, o] = queued; queued = null; if (t.path !== shown.path) go(t, { ...o, initial: false }); else setNav(NAV_KEY[shown.name]); }
}

initRouter(go, shell.docTitle);
