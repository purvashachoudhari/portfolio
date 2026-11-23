import { WORK } from "../content/work.js";
import { registerPage, navigate } from "./pages.js";

/* the Work page: a 2×2 grid of project cards (/#work) and one case study at a time (/#work/<slug>). Content: src/content/work.js */
const SKY = ["#2A6AA4", "#3373AD"];   // the splash transition's sky (transitions are off for now: see ANIMATE in pageTransition.js)
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* placeholder graphic until there's an image: soft shapes on the cover colour */
const placeholder = `<svg class="case-ph" viewBox="0 0 160 70" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="122" cy="20" r="26" fill="#FFFFFF" fill-opacity=".45"/><rect x="18" y="38" width="70" height="10" rx="5" fill="#FFFFFF" fill-opacity=".6"/><rect x="18" y="52" width="44" height="7" rx="3.5" fill="#FFFFFF" fill-opacity=".45"/><circle cx="34" cy="20" r="10" fill="#FFFFFF" fill-opacity=".55"/></svg>`;
const cover = (c) => `<div class="case-cover" style="background:${esc(c.cover)}">${c.image ? `<img src="${esc(c.image)}" alt="">` : placeholder}</div>`;
const tags = (c) => `<ul class="case-tags">${c.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
const meta = (c) => `<span class="case-meta">${esc(c.role)} · ${esc(c.year)}</span>`;

function list(body) {
  body.innerHTML = `<header class="page-head"><h1 class="page-title">${esc(WORK.title)}</h1></header>
  <ul class="work-grid">${WORK.cases.map((c) => `<li><a class="work-card" href="#work/${esc(c.slug)}">${cover(c)}<div class="work-text"><h2>${esc(c.title)}</h2><p>${esc(c.summary)}</p></div></a></li>`).join("")}</ul>`;
  return body.querySelector("h1");
}

const SECTIONS = [["problem", "Problem"], ["process", "Process"], ["solution", "Solution"], ["impact", "Impact"]];
function detail(body, c) {
  body.innerHTML = `<a class="case-all" href="#work">← All work</a>
  <header class="case-hero">${cover(c)}<div>${meta(c)}<h1 class="page-title">${esc(c.title)}</h1><p class="page-intro">${esc(c.summary)}</p>${tags(c)}</div></header>
  ${SECTIONS.map(([k, label]) => `<section class="case-section"><h2>${label}</h2>${(c[k] || []).map((p) => `<p>${esc(p)}</p>`).join("")}</section>`).join("")}`;
  return body.querySelector("h1");
}

registerPage("work", (body, sub) => {
  const c = sub && WORK.cases.find((x) => x.slug === sub);
  return c ? detail(body, c) : list(body);
}, { name: WORK.title, sky: SKY });

/* links inside the page navigate without reloading (new-tab / modified clicks still work normally) */
document.getElementById("page-work").addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#work"]');
  if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); navigate(a.getAttribute("href"));
});
