import { esc } from "../lib/html.js";

/* FeedbackMic: tap-to-talk for the Feedback message box (src/components/FeedbackPanel.js), with the browser's own Web Speech API:
   no server, no library, nothing recorded or stored; only the words end up in the box (sent with the form as usual).
   Only where the browser has it (Chrome, Edge, Safari incl. iOS, Android Chrome; not Firefox): MIC_SUPPORTED.
   Tap to start, tap again to stop; it also stops after ~4s without new words, or when the panel closes (stop()).
   Words are added after what's already typed (with a space), never replacing it. While listening, the box's own text
   is transparent and .fb-mirror (same box, same font) draws it on top: the typed and final words normal, the interim
   ones faded; both scroll together, to the bottom as words come in. */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const MIC_SUPPORTED = !!SR;
const SILENCE_MS = 4000, NOTE_MS = 3000;

export const MIC_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>`;

/* els: { box (the wrapper), msg (textarea), mirror, btn, note }; text: { listening, blocked, missed }; onText: after a session adds words */
export function initMic({ box, msg, mirror, btn, note }, text, onText) {
  let rec = null, base = "", finals = "", interim = "", silence = 0, noteTimer = 0, placeholder = msg.placeholder;

  const join = (...parts) => parts.filter(Boolean).join(" ");
  const said = () => join(finals, interim);
  /* the box's text: what was there, a space if it needs one, then the words */
  const lead = () => (base && said() && !/\s$/.test(base) ? `${base} ` : base);

  function render() {
    msg.value = lead() + said();
    mirror.innerHTML = `${esc(lead() + finals)}${interim ? `<span class="fb-interim">${esc((finals ? " " : "") + interim)}</span>` : ""}​`;
    msg.scrollTop = msg.scrollHeight;
    mirror.scrollTop = msg.scrollTop;
  }

  function showNote(s) {
    note.textContent = s; note.hidden = false;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { note.hidden = true; }, NOTE_MS);
  }

  const armSilence = () => { clearTimeout(silence); silence = setTimeout(stop, SILENCE_MS); };

  function start() {
    base = msg.value; finals = ""; interim = "";
    note.hidden = true;
    rec = new SR();
    rec.lang = navigator.language || "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      const fin = [], tmp = [];
      for (const r of e.results) (r.isFinal ? fin : tmp).push(r[0].transcript.trim());
      finals = join(...fin); interim = join(...tmp);
      render(); armSilence();
    };
    rec.onerror = (e) => {
      if (["not-allowed", "service-not-allowed", "audio-capture"].includes(e.error)) showNote(text.blocked);
      else if (["no-speech", "network"].includes(e.error)) showNote(text.missed);
    };
    rec.onend = finish;
    try { rec.start(); } catch { rec = null; showNote(text.missed); return; }
    box.classList.add("is-listening");
    btn.setAttribute("aria-pressed", "true");
    msg.placeholder = text.listening;
    render(); armSilence();
  }

  /* the session is over (stopped, timed out, an error, or the browser ended it): the words stay as normal text */
  function finish() {
    if (!rec) return;
    rec.onresult = rec.onerror = rec.onend = null;
    rec = null; clearTimeout(silence);
    const added = said();
    msg.value = lead() + added;
    interim = "";
    box.classList.remove("is-listening");
    btn.setAttribute("aria-pressed", "false");
    msg.placeholder = placeholder;
    mirror.textContent = "";
    if (added) onText();
  }

  function stop() {
    if (!rec) return;
    try { rec.stop(); } catch { /* already stopping */ }
    finish();
  }

  btn.addEventListener("click", () => (rec ? stop() : start()));
  msg.addEventListener("scroll", () => { mirror.scrollTop = msg.scrollTop; });
  msg.addEventListener("input", stop);   // typing takes over from the mic
  return { stop };
}
