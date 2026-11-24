/* every case study, by slug (the URL is /work/<slug>). To add one: copy meramonitor.js, change it, import it here,
   and set case: "<slug>" on its card in src/content/work.js */
import meramonitor from "./meramonitor.js";

export const CASES = { [meramonitor.slug]: meramonitor };
