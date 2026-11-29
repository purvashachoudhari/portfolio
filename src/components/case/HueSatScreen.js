import { esc } from "../../ui/html.js";
import "./HueSatScreen.css";

/* HueSatScreen: the fixture's onboard display on its "Preset 1 color" page (Figma 3030:7910), built in code so the
   selectors can move: the black display between the fixture's three buttons, an H row (rainbow bar with the selector
   frame at hue / 360) and an S row (grey → the hue at full saturation, knob at sat / 100).
   hueSatScreen({ title, hue, sat }) returns the markup; setHueSat(el, hue, sat) moves the selectors (HueSatScreen.css
   turns --hs-hue-at / --hs-sat-at into translateX). Leave hue / sat out to render it without selectors until the
   first setHueSat(). It is a picture of the product, so screen readers skip it. */
const ICONS = "/assets/cases/etc";
/* the selector positions as CSS variables (0-1 along each bar) and the hue for the S bar's far end */
const vars = (hue, sat) => `--hs-hue:${hue.toFixed(1)};--hs-hue-at:${(hue / 360).toFixed(4)};--hs-sat-at:${(sat / 100).toFixed(4)}`;

export const hueSatScreen = ({ title, hue, sat } = {}) => {
  const ready = hue != null && sat != null;
  return `<div class="hs-fit" aria-hidden="true"><div class="hs${ready ? "" : " is-pending"}"${ready ? ` style="${vars(hue, sat)}"` : ""}>
  <div class="hs-side"><span class="hs-btn"></span></div>
  <div class="hs-page">
    <div class="hs-top"><img class="hs-back" src="${ICONS}/hs-back.svg" alt="" width="12" height="12"><span>${esc(title)}</span></div>
    <div class="hs-body">
      <div class="hs-rows">
        <div class="hs-row"><span class="hs-key">H</span><span class="hs-bar hs-bar--hue"><span class="hs-rail"><span class="hs-frame"></span></span></span></div>
        <div class="hs-row"><span class="hs-key">S</span><span class="hs-bar hs-bar--sat"><span class="hs-rail"><img class="hs-knob" src="${ICONS}/hs-handle.svg" alt="" width="6" height="6"></span></span></div>
      </div>
      <span class="hs-scroll"><span class="hs-thumb"></span></span>
    </div>
  </div>
  <div class="hs-side"><span class="hs-btn"></span><span class="hs-btn"></span></div>
</div></div>`;
};

/* el: the .hs element */
export function setHueSat(el, hue, sat) {
  el.style.cssText = vars(hue, sat);
  el.classList.remove("is-pending");
}
