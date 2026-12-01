/* every case study, by slug (the URL is /work/<slug>). To add one: copy mera.js, change it, import it here,
   add its colours as [data-case="<theme>"] in src/styles/cases/<case>.css (imported in src/main.js), and set case: "<slug>" on its card in src/content/work.js */
import mera from "./mera.js";
import dining from "./dining.js";
import etc from "./etc.js";
import grateful from "./grateful.js";

export const CASES = { [mera.slug]: mera, [dining.slug]: dining, [etc.slug]: etc, [grateful.slug]: grateful };
