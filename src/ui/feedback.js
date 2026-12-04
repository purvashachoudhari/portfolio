import { FEEDBACK, FEEDBACK_URL } from "../content/site.js";
import { ui } from "../state.js";
import { esc } from "./html.js";
import { reduce } from "../motion.js";
import { MIC_SUPPORTED, MIC_ICON, initMic } from "./feedbackMic.js";
import { slideOut, slideIn } from "./pillSlide.js";
import { track } from "../analytics.js";

/* the Feedback tab: a text-only vertical tab in the shared .glass-dark surface (base.css), centred on the right edge of every page (feedback.css places it), and the panel it
   opens: a modal <dialog> that slides in from the right (on phones it floats up between the top and the comment pill). The form posts
   to the Google Sheet's Apps Script (FEEDBACK_URL in content/site.js) as a urlencoded form (a simple request: no CORS
   preflight): type, email, message, page (the path) and _gotcha (the honeypot, empty for people).
   Compact: no labels above the boxes (the placeholders, also their aria-labels); the panel never grows past ~300px.
   The message box has a tap-to-talk mic where the browser supports speech to text (src/ui/feedbackMic.js).
   Esc, ✕ or a click outside closes it and focus goes back to the tab; Tab stays inside the panel.
   Phones: the tab slides out first (THE pill slide, src/ui/pillSlide.js) and only then the panel shows, so the two never
   overlap; closing hides the panel at once, then the tab slides back in. */
const CLOSE = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`;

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
    <div class="fb-msg-box${MIC_SUPPORTED ? " has-mic" : ""}">
      <textarea class="fb-input fb-msg" id="fbMsg" name="message" required placeholder="${esc(FEEDBACK.message)}" aria-label="${esc(FEEDBACK.message)}" aria-describedby="fbMsgErr"></textarea>
      ${MIC_SUPPORTED ? `<div class="fb-input fb-msg fb-mirror" aria-hidden="true"></div>
      <button class="fb-mic" type="button" aria-label="${esc(FEEDBACK.mic)}" aria-pressed="false">${MIC_ICON}</button>` : ""}
    </div>
    <p class="fb-err" id="fbMsgErr" hidden>Please write a few words first.</p>
    ${MIC_SUPPORTED ? `<p class="fb-mic-note" role="status" hidden></p>` : ""}
    <input class="fb-input fb-email" id="fbEmail" name="email" type="email" autocomplete="email" inputmode="email" placeholder="${esc(FEEDBACK.email)}" aria-label="${esc(FEEDBACK.email)}" aria-describedby="fbEmailErr">
    <p class="fb-err" id="fbEmailErr" hidden>That email doesn't look right.</p>
    <input type="hidden" name="page">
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
const card = dlg.querySelector(".fb-card");
const mic = MIC_SUPPORTED ? initMic({
  box: dlg.querySelector(".fb-msg-box"), msg, mirror: dlg.querySelector(".fb-mirror"),
  btn: dlg.querySelector(".fb-mic"), note: dlg.querySelector(".fb-mic-note")
}, { listening: FEEDBACK.listening, blocked: FEEDBACK.micBlocked, missed: FEEDBACK.micMissed },
() => { if (!msgErr.hidden) invalid(msg, msgErr, !msg.value.trim()); }) : null;
const phone = window.matchMedia("(max-width:768px)");
let closeTimer = 0, busy = false, closing = false;

/* in: slides from the right (on phones it floats up a little and fades in); reduced motion: a fade */
const frames = (open) => {
  const off = reduce ? { opacity: 0 } : phone.matches ? { transform: "translateY(24px)", opacity: 0 } : { transform: "translateX(calc(100% + 48px))" };
  const on = reduce ? { opacity: 1 } : phone.matches ? { transform: "none", opacity: 1 } : { transform: "none" };
  return open ? [off, on] : [on, off];
};
const timing = (open) => ({ duration: reduce ? 150 : open ? 300 : 220, easing: open ? "ease-out" : "ease-in" });

const TAB_SHIFT = 4, GAP = 16;   // the tab's slide-in when open (feedback.css), the space between it and the panel
let opening = false;
async function open() {
  if (dlg.open || opening) return;
  clearTimeout(closeTimer);
  if (phone.matches) { opening = true; await slideOut([tab]); opening = false; }
  /* the panel stands GAP clear of the tab (its open position: 4px further in), wherever the tab's size puts its edge */
  dlg.style.setProperty("--fb-right", `${window.innerWidth - tab.offsetLeft + TAB_SHIFT + GAP}px`);
  dlg.showModal(); ui.modal = true; closing = false;
  tab.setAttribute("aria-expanded", "true");
  (dlg.querySelector(".fb-chip input:checked") || dlg.querySelector(".fb-chip input")).focus();
  dlg.animate(frames(true), timing(true));
  track("feedback_open");
}
function close() {
  if (!dlg.open || closing) return;
  mic?.stop();
  closing = true; clearTimeout(closeTimer);
  if (phone.matches) { dlg.close(); slideIn([tab]); return; }   // phones: gone at once, then the tab slides back
  dlg.animate(frames(false), timing(false)).finished.then(() => dlg.close(), () => dlg.close());
}
dlg.addEventListener("close", () => {
  mic?.stop();   // (also when the dialog closes some other way)
  ui.modal = false; closing = false;
  tab.setAttribute("aria-expanded", "false");
  tab.focus({ preventScroll: true });
  /* after a sent message, the next open starts with a fresh form */
  if (!done.hidden) { form.reset(); form.hidden = false; done.hidden = true; card.style.height = ""; }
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
  mic?.stop();   // a session still on: its words go in the box first
  const badMsg = invalid(msg, msgErr, !msg.value.trim()), badEmail = invalid(email, emailErr, !email.validity.valid);
  if (badMsg || badEmail) { (badMsg ? msg : email).focus(); return; }

  form.elements.page.value = location.pathname;

  busy = true; status.hidden = true;
  send.disabled = true; send.textContent = FEEDBACK.sending;
  try {
    const body = new URLSearchParams(new FormData(form));
    if (!body.has("type")) body.set("type", "");   // no chip picked: still send the field, empty
    const res = await fetch(FEEDBACK_URL, { method: "POST", body, redirect: "follow" });
    /* a readable answer must say ok: true; one that can't be read (the request itself went through) counts as sent */
    const reply = await res.json().catch(() => null);
    if (reply && reply.ok !== true) throw new Error(`Feedback not saved: ${JSON.stringify(reply)}`);
    card.style.height = `${card.offsetHeight}px`;   // the thank-you keeps the panel's size: no jump
    /* the chip's first word only ("Love this" → love): never the message or the email */
    const type = body.get("type").split(" ")[0].toLowerCase();
    track("feedback_sent", type ? { type } : undefined);
    form.hidden = true; done.hidden = false;
    done.setAttribute("tabindex", "-1"); done.focus();
    closeTimer = setTimeout(close, 2000);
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
