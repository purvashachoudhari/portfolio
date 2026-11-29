/* every case study, by slug (the URL is /work/<slug>). To add one: copy mera.js, change it, import it here,
   add its colours to page.css as [data-case="<theme>"], and set case: "<slug>" on its card in src/content/work.js */
import mera from "./mera.js";
import dining from "./dining.js";

export const CASES = { [mera.slug]: mera, [dining.slug]: dining };
