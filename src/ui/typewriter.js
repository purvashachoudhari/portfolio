/* A looping typewriter: types each item into el letter by letter, holds it, deletes it, pauses, then the next item,
   wrapping round forever. It runs only while started, the tab is visible and `watch` is on screen.
   Returns { start, stop }. el gets plain text only (put a caret after it in the markup if wanted). */
export function typewriter(el, items, { typeMs = 45, deleteMs = 25, holdMs = 1600, gapMs = 300, watch = el } = {}) {
  const words = items.map((t) => Array.from(t));    // by code point, so a character is never split in two
  let i = 0, n = 0, phase = "type", timer = null, running = false, inView = true;
  const delay = () => ({ type: typeMs, hold: holdMs, delete: deleteMs, gap: gapMs })[phase];
  const active = () => running && inView && !document.hidden;

  function tick() {
    timer = null;
    if (!active()) return;
    const w = words[i];
    if (phase === "type") { el.textContent = w.slice(0, ++n).join(""); if (n >= w.length) phase = "hold"; }
    else if (phase === "hold") phase = "delete";
    else if (phase === "delete") { el.textContent = w.slice(0, --n).join(""); if (n <= 0) phase = "gap"; }
    else { i = (i + 1) % words.length; phase = "type"; }
    sync();
  }
  /* keeps exactly one timer while active, none while paused (resuming carries on from where it stopped) */
  function sync() {
    if (active()) { if (!timer) timer = setTimeout(tick, delay()); }
    else if (timer) { clearTimeout(timer); timer = null; }
  }

  document.addEventListener("visibilitychange", sync);
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }).observe(watch);

  return {
    start() { running = true; sync(); },
    stop() { running = false; sync(); }
  };
}
