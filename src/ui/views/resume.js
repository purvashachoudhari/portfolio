import { RESUME_PAGE as R } from "../../content/resume.js";
import { esc } from "../html.js";

/* /resume (Figma "Resume — Option B · Editorial", 3362:14592): Experience (heading row with the Download button, then one
   row per role: date + location | role + company chip + lines), Education + Awards & research as two cards, Skills & tools
   as chip rows, and a black footer with a second Download button. Renders src/content/resume.js only.
   Motion: each row / card / block fades up 12px as it enters; ones entering together stagger. Reduced motion: none.
   Phones: date and location sit above the role, the top Download button is a 44px icon-only circle, cards and footer stack.
   Styles: .rs in src/styles/page.css */

const RM = matchMedia("(prefers-reduced-motion: reduce)");
const STAGGER = 80;

/* the Download button: dark (top) or light (footer); `round` lets it shrink to an icon-only circle on phones */
const download = (light, round) => `<a class="rs-dl${light ? " rs-dl--light" : ""}${round ? " rs-dl--round" : ""}" href="${esc(R.pdf)}" download aria-label="${esc(R.download)}">
    <img class="rs-dl-icon" src="/assets/resume/${light ? "dl-black" : "dl-white"}.svg" width="18" height="18" alt="">
    <span class="rs-dl-label">${esc(R.download)}</span>
  </a>`;
const chip = (label, kind) => `<li class="rs-chip rs-chip--${kind}">${esc(label)}</li>`;
const head = (id, title, intro) => `<div class="rs-head"><h2 class="rs-title" id="${id}">${esc(title)}</h2><p class="rs-intro">${esc(intro)}</p></div>`;

const role = (e) => `<li class="rs-row rs-in">
    <div class="rs-when"><p class="rs-date">${esc(e.date)}</p><p class="rs-place">${esc(e.location)}</p></div>
    <div class="rs-what">
      <div class="rs-role-line"><h3 class="rs-role">${esc(e.role)}</h3><span class="rs-chip rs-chip--co" style="--chip-bg:${esc(e.chip.bg)};--chip-fg:${esc(e.chip.text)}">${esc(e.chip.label)}</span></div>
      ${e.lines.map((l) => `<p class="rs-line">${esc(l)}</p>`).join("")}
    </div>
  </li>`;

const html = () => `<article class="rs">
  <section class="rs-exp" aria-labelledby="rs-exp-title">
    <div class="rs-exp-top rs-in">
      ${head("rs-exp-title", R.experienceTitle, R.experienceIntro)}
      <div class="rs-get">${download(false, true)}<p class="rs-meta">${esc(R.pdfMeta)}</p></div>
    </div>
    <ol class="rs-rows">${R.experience.map(role).join("")}</ol>
  </section>

  <div class="rs-cards">
    <section class="rs-card rs-in" aria-labelledby="rs-edu-title">
      <h2 class="rs-card-title" id="rs-edu-title">${esc(R.educationTitle)}</h2>
      ${R.education.map((d) => `<div class="rs-edu"><p class="rs-degree">${esc(d.degree)}</p><p class="rs-school">${esc(d.school)}</p><p class="rs-edu-meta">${esc(d.place)} · ${esc(d.when)}</p></div>`).join("")}
    </section>
    <section class="rs-card rs-card--awards rs-in" aria-labelledby="rs-awards-title">
      <h2 class="rs-card-title" id="rs-awards-title">${esc(R.awardsTitle)}</h2>
      <ul class="rs-awards">${R.awards.map((a) => `<li><img class="rs-dot" src="/assets/resume/dot.svg" width="8" height="8" alt=""><span>${esc(a)}</span></li>`).join("")}</ul>
    </section>
  </div>

  <section class="rs-kit" aria-labelledby="rs-kit-title">
    <div class="rs-in">${head("rs-kit-title", R.toolkitTitle, R.toolkitIntro)}</div>
    <div class="rs-kit-row rs-in"><h3 class="rs-kit-label">${esc(R.skillsLabel)}</h3><ul class="rs-chips">${R.skills.map((s) => chip(s, "skill")).join("")}</ul></div>
    <div class="rs-kit-row rs-in"><h3 class="rs-kit-label">${esc(R.toolsLabel)}</h3><ul class="rs-chips">${R.tools.map((t) => chip(t, "tool")).join("")}</ul></div>
  </section>

  <section class="rs-foot rs-in" aria-label="${esc(R.download)}">
    <div class="rs-foot-text"><p class="rs-foot-title">${esc(R.footer.title)}</p><p class="rs-foot-email">${esc(R.footer.email)}</p></div>
    ${download(true, false)}
  </section>
</article>`;

/* ---------- fade up as they enter: once each; those entering in the same batch stagger top to bottom ---------- */
function mount(page) {
  const items = [...page.querySelectorAll(".rs-in")];
  if (RM.matches || !("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("is-in")); return null; }
  const timers = new Set();
  const io = new IntersectionObserver((entries) => {
    const now = entries.filter((e) => e.isIntersecting).map((e) => e.target)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    now.forEach((el, i) => {
      io.unobserve(el);
      el.style.transitionDelay = `${i * STAGGER}ms`;
      el.classList.add("is-in");
      const t = setTimeout(() => { timers.delete(t); el.style.transitionDelay = ""; }, 700 + i * STAGGER);
      timers.add(t);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0 });
  page.querySelector(".rs").classList.add("rs--anim");
  items.forEach((el) => io.observe(el));
  return () => { io.disconnect(); timers.forEach(clearTimeout); };
}

export default () => ({ title: R.title, bg: "#FFFFFF", html: html(), mount });
