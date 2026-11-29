import "./styles/base.css";
import "./styles/hud.css";
import "./styles/nav.css";
import "./styles/page.css";
import "./styles/cases/dining.css";
import "./styles/cases/etc.css";
import { initRouter } from "./router.js";
import { ui } from "./state.js";
import { setNav } from "./ui/nav.js";
import * as shell from "./ui/shell.js";
import "./ui/story.js";

/* app shell: routes between the 3D island (/) and the inner pages. The island (three.js + the scene) is a separate
   chunk, loaded only on / or when Island is clicked from a page. */
let island = null;
function bootIsland({ fromPage }) {
  island ??= import("./island.js").then(async (m) => {
    if (fromPage) m.skipIntroNow();   // arriving from a page: no long fly-in
    await m.firstFrame;
    return m;
  }).catch((e) => { console.error(e); return null; });   // no WebGL: the island's own fallback message shows
  return island;
}

const NAV_KEY = { island: "island", work: "work", case: "work", playground: "playground", resume: "resume", about: "about", notfound: null };
let shown = null, busy = false, queued = null;

async function go(to, opts) {
  if (busy) { queued = [to, opts]; return; }
  busy = true;
  try {
    const from = shown;
    const select = () => setNav(NAV_KEY[to.name]);
    if (opts.initial) {
      select();
      if (to.name === "island") bootIsland({ fromPage: false });
      else shell.show(to);
    } else if (to.name === "island") {
      if (from && from.name !== "island") {
        ui.covered = false;   // let the island draw (its first frame, or resume) under the sheet before it drops away
        const m = await bootIsland({ fromPage: true });
        await shell.leave(() => m?.resume(), select);
      } else select();
    } else if (!from || from.name === "island") await shell.enter(to, select);   // the selection moves while the nav is off screen
    else if (from.path !== to.path) { select(); await shell.swap(from, to, opts); }   // the nav stays put; its highlight glides
    shown = to;
  } finally { busy = false; }
  /* the address moved on while animating (fast clicks, Back mid-transition): catch up to the latest */
  if (queued) { const [t, o] = queued; queued = null; if (t.path !== shown.path) go(t, { ...o, initial: false }); }
}

initRouter(go);
