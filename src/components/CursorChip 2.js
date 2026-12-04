import { arrowNE } from "../lib/html.js";

/* CursorChip: on a mouse or trackpad, an element with data-cursor="<label>" swaps the cursor for a small glass pill
   ("<label> ↗") that follows the pointer with a slight lag. Optional tint: data-cursor-bg / data-cursor-ink (colours).
   On a link or button the chip has the ↗ and shrinks while pressed; on anything else (a card that isn't clickable)
   it's only the label and doesn't react to a press.
   Markup only needs the attributes; a view's mount calls initCursorChips(page) and its cleanup calls the returned stop.
   The chip has pointer-events: none, so clicks go to the element under it; keyboard focus never shows it.
   Touch / no hover: nothing happens. Reduced motion: no lag and no scale, it only fades (src/components/CursorChip.css). */
const fine = matchMedia("(hover: hover) and (pointer: fine)");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const LERP = 0.2, OUT_MS = 120;

let chip, pill, label;
let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false, hideAt = 0;

function build() {
  chip = document.createElement("div");
  chip.className = "cursor-chip";
  chip.setAttribute("aria-hidden", "true");
  chip.innerHTML = `<span class="cursor-chip-pill"><span class="cursor-chip-label"></span>${arrowNE("cursor-chip-arrow")}</span>`;
  pill = chip.firstElementChild;
  label = pill.firstElementChild;
  document.body.append(chip);
}

const place = () => { chip.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`; };

function frame() {
  const k = reduce.matches ? 1 : LERP;
  x += (tx - x) * k; y += (ty - y) * k;
  place();
  raf = on || performance.now() < hideAt ? requestAnimationFrame(frame) : 0;
}

function show(el, e) {
  if (!chip) build();
  label.textContent = el.dataset.cursor;
  pill.classList.toggle("is-action", el.matches("a[href], button"));
  pill.style.setProperty("--chip-bg", el.dataset.cursorBg || "");
  pill.style.setProperty("--chip-ink", el.dataset.cursorInk || "");
  tx = e.clientX; ty = e.clientY;
  if (!raf) { x = tx; y = ty; place(); raf = requestAnimationFrame(frame); }   // fresh: appear on the pointer, not fly in
  on = true;
  pill.classList.add("is-on");
}

function hide() {
  if (!on) return;
  on = false; hideAt = performance.now() + OUT_MS;
  pill.classList.remove("is-on", "is-down");
}

/* root: where the [data-cursor] elements are. Returns stop (removes the listeners, hides the chip) */
export function initCursorChips(root) {
  if (!fine.matches) return () => {};
  const els = [...root.querySelectorAll("[data-cursor]")];
  const enter = (e) => { if (e.pointerType !== "touch") show(e.currentTarget, e); };
  const move = (e) => { tx = e.clientX; ty = e.clientY; };
  const down = (e) => { if (on && e.button === 0 && pill.classList.contains("is-action")) pill.classList.add("is-down"); };
  const up = () => { pill?.classList.remove("is-down"); };
  const pairs = [["pointerenter", enter], ["pointermove", move], ["pointerleave", hide], ["pointerdown", down]];
  for (const el of els) for (const [n, f] of pairs) el.addEventListener(n, f);
  window.addEventListener("pointerup", up);
  return () => {
    for (const el of els) for (const [n, f] of pairs) el.removeEventListener(n, f);
    window.removeEventListener("pointerup", up);
    hide();
  };
}
