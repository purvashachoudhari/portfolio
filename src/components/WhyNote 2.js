import { esc } from "../lib/html.js";

/* WhyNote: the white speech bubble with the upright "Why" sticker (labels.why can rename it; "Why" by default) */
export const whyNote = (text, L) => (text ? `<aside class="cs-why"><div class="cs-why-bubble"><span class="cs-sticker">${esc(L.why || "Why")}</span><p>${esc(text)}</p></div></aside>` : "");
