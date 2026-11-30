import { FEEDBACK, FEEDBACK_ENDPOINT } from "../content/site.js";
import { ui } from "../state.js";
import { esc } from "./html.js";
import { reduce } from "../motion.js";

/* the Feedback tab: a text-only vertical tab in the shared .glass-dark surface (base.css), centred on the right edge of every page (feedback.css places it), and the panel it
   opens: a modal <dialog> that slides in from the right (a bottom sheet above the tab bar on phones). The form posts
   to Formspree (FEEDBACK_ENDPOINT in content/site.js) with the page, screen size, browser and time added.
   Esc or ✕ closes it and focus goes back to the tab; Tab stays inside the panel. */
const CLOSE = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`;

const tab = document.createElement("button");
tab.type = "button"; tab.className = "fb-tab glass-dark"; tab.id = "fbTab";
tab.setAttribute("aria-label", "Give feedback"); tab.setAttribute("aria-haspopup", "dialog");
tab.setAttribute("aria-expanded", "false"); tab.setAttribute("aria-controls", "feedback");
tab.innerHTML = `<span class="fb-tab-text">${esc(FEEDBACK.tab)}</span>`;

const dlg = document.createElement("dialog");
dlg.className = "fb"; dlg.id = "feedback"; dlg.setAttribute("aria-labelledby", "fbTitle");
dlg.innerHTML = `<div class="fb-card glass-dark">
  <div class="fb-head"><h2 class="fb-title" id="fbTitle">${esc(FEEDBACK.title)}</h2>
    <button class="fb-close" type="button" aria-label="Close feedback">${CLOSE}</button></div>
  <form class="fb-form" novalidate>
    <div class="fb-types" role="radiogroup" aria-label="Feedback type">
      ${FEEDBACK.types.map((t) => `<label class="fb-chip"><input type="radio" name="type" value="${esc(t)}"><span>${esc(t)}</span></label>`).join("")}
    </div>
    <label class="fb-label" for="fbMsg">${esc(FEEDBACK.message)}</label>
    <textarea class="fb-input fb-msg" id="fbMsg" name="message" rows="5" required aria-describedby="fbMsgErr"></textarea>
    <p class="fb-err" id="fbMsgErr" hidden>Please write a few words first.</p>
    <label class="fb-label" for="fbEmail">${esc(FEEDBACK.email)} <span class="fb-opt">(optional)</span></label>
    <input class="fb-input" id="fbEmail" name="email" type="email" autocomplete="email" inputmode="email" aria-describedby="fbEmailErr">
    <p class="fb-err" id="fbEmailErr" hidden>That email doesn't look right.</p>
    <input type="hidden" name="route"><input type="hidden" name="screen"><input type="hidden" name="userAgent"><input type="hidden" name="timestamp">
    <div class="fb-hp" aria-hidden="true"><label>Leave this empty <input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label></div>
    <div class="fb-status" role="alert" hidden><p class="fb-status-text">${esc(FEEDBACK.error)}</p></div>
    <button class="fb-send" type="submit">${esc(FEEDBACK.send)}</button>
  </form>
  <div class="fb-done" role="status" hidden><p>${esc(FEEDBACK.success)}</p></div>
</div>`;
document.body.append(tab, dlg);

const form = dlg.querySelector(".fb-form"), msg = dlg.querySelector("#fbMsg"), email = dlg.querySelector("#fbEmail");
const msgErr = dlg.querySelector("#fbMsgErr"), emailErr = dlg.querySelector("#fbEmailErr");
const send = dlg.querySelector(".fb-send"), status = dlg.querySelector(".fb-status"), done = dlg.querySelector(".fb-done");
const phone = window.matchMedia("(max-width:768px)");
let closeTimer = 0, busy = false, closing = false;

/* in: slides from the right (up from the bottom on phones); reduced motion: a fade */
const frames = (open) => {
  const off = reduce ? { opacity: 0 } : { transform: phone.matches ? "translateY(100%)" : "translateX(calc(100% + 24px))" };
  const on = reduce ? { opacity: 1 } : { transform: "none" };
  return open ? [off, on] : [on, off];
};
const timing = (open) => ({ duration: reduce ? 150 : open ? 300 : 220, easing: open ? "ease-out" : "ease-in" });

function open() {
  if (dlg.open) return;
  clearTimeout(closeTimer);
  dlg.showModal(); ui.modal = true; closing = false;
  tab.setAttribute("aria-expanded", "true");
  (dlg.querySelector(".fb-chip input:checked") || dlg.querySelector(".fb-chip input")).focus();
  dlg.animate(frames(true), timing(true));
}
function close() {
  if (!dlg.open || closing) return;
  closing = true; clearTimeout(closeTimer);
  dlg.animate(frames(false), timing(false)).finished.then(() => dlg.close(), () => dlg.close());
}
dlg.addEventListener("close", () => {
  ui.modal = false; closing = false;
  tab.setAttribute("aria-expanded", "false");
  tab.focus({ preventScroll: true });
  /* after a sent message, the next open starts with a fresh form */
  if (!done.hidden) { form.reset(); form.hidden = false; done.hidden = true; }
});
tab.addEventListener("click", open);
dlg.querySelector(".fb-close").addEventListener("click", close);
dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });   // Esc: animate out, then close
/* the card fills the dialog, so a click on the dialog itself is on the backdrop: outside */
dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
/* focus trap */
dlg.addEventListener("keydown", (e) => {
  if (e.key !== "Tab") return;
  const f = [...dlg.querySelectorAll("button, input:not([type=hidden]):not([tabindex='-1']), textarea")]
    .filter((el) => !el.closest("[hidden]") && !el.disabled);
  /* the chips are one radio group: one Tab stop (the checked one, or the first if none is) */
  const radios = f.filter((el) => el.type === "radio"), stop = radios.find((r) => r.checked) || radios[0];
  for (const r of radios) if (r !== stop) f.splice(f.indexOf(r), 1);
  const i = f.indexOf(document.activeElement);
  if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
});

function invalid(input, err, bad) {
  err.hidden = !bad;
  input.toggleAttribute("aria-invalid", bad);
  return bad;
}
msg.addEventListener("input", () => { if (!msgErr.hidden) invalid(msg, msgErr, !msg.value.trim()); });
email.addEventListener("input", () => { if (!emailErr.hidden) invalid(email, emailErr, !email.validity.valid); });

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (busy) return;
  const badMsg = invalid(msg, msgErr, !msg.value.trim()), badEmail = invalid(email, emailErr, !email.validity.valid);
  if (badMsg || badEmail) { (badMsg ? msg : email).focus(); return; }

  form.elements.route.value = location.pathname + location.search;
  form.elements.screen.value = `${window.innerWidth}×${window.innerHeight} @${window.devicePixelRatio || 1}x (screen ${screen.width}×${screen.height})`;
  form.elements.userAgent.value = navigator.userAgent;
  form.elements.timestamp.value = new Date().toISOString();

  busy = true; status.hidden = true;
  send.disabled = true; send.textContent = FEEDBACK.sending;
  try {
    if (FEEDBACK_ENDPOINT.includes("YOUR_ID")) console.warn("Feedback: set FEEDBACK_ENDPOINT in src/content/site.js to your Formspree form.");
    const res = await fetch(FEEDBACK_ENDPOINT, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`Formspree ${res.status}`);
    form.hidden = true; done.hidden = false;
    done.setAttribute("tabindex", "-1"); done.focus();
    closeTimer = setTimeout(close, 2500);
  } catch (err) {
    console.error(err);
    status.hidden = false;
    send.textContent = FEEDBACK.retry;   // the Send button becomes the retry
    send.disabled = false; busy = false;
    send.focus();
    return;
  }
  send.disabled = false; send.textContent = FEEDBACK.send; busy = false;
});
