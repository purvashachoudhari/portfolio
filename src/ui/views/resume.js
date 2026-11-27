import { RESUME, RESUME_PAGE } from "../../content/site.js";
import { esc } from "../html.js";

/* /resume: the PDF in a viewer across the content column, with a Download button.
   The file is checked first: if it isn't there (or the server answers with a page instead of a PDF), a placeholder
   message shows in the viewer's place instead of the browser's error. */
const ready = () => `<div class="resume-bar">
    <a class="btn" href="${esc(RESUME)}" download>${esc(RESUME_PAGE.download)}</a>
    <a class="resume-open" href="${esc(RESUME)}" target="_blank" rel="noopener">${esc(RESUME_PAGE.open)} <span aria-hidden="true">↗</span></a>
  </div>
  <iframe class="resume-frame" src="${esc(RESUME)}#view=FitH&amp;navpanes=0" title="${esc(RESUME_PAGE.frameTitle)}"></iframe>`;
const missing = () => `<div class="resume-missing ph"><p class="message-heading">${esc(RESUME_PAGE.missingHeading)}</p><p class="message-body">${esc(RESUME_PAGE.missingBody)}</p></div>`;

async function hasPdf() {
  try {
    const r = await fetch(RESUME, { method: "HEAD", cache: "no-cache" });
    return r.ok && /pdf/i.test(r.headers.get("content-type") || "");
  } catch { return false; }
}

function mount(page) {
  const slot = page.querySelector(".resume");
  let alive = true;
  hasPdf().then((ok) => {
    if (!alive) return;
    slot.innerHTML = ok ? ready() : missing();
    slot.removeAttribute("aria-busy");
  });
  return () => { alive = false; };
}

export default () => ({
  title: RESUME_PAGE.title,
  size: "md",
  bg: "#FFFFFF",
  html: `<section class="resume" aria-label="${esc(RESUME_PAGE.title)}" aria-busy="true"><div class="resume-frame resume-frame--loading ph" aria-hidden="true"></div></section>`,
  mount
});
