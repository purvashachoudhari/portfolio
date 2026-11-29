/* A colour timeline: hue / saturation keyframes measured from a video (e.g. public/assets/cases/etc/etc-cover-colors.json:
   { duration, keyframes: [{ t, h, s }] }, t in seconds, h 0-360, s 0-100). colorAt() samples it at a time, easeColor()
   moves a shown colour part of the way toward a target. Hue always travels the shortest way round the circle. */

const wrapHue = (h) => ((h % 360) + 360) % 360;
/* the signed shortest step from hue a to hue b, in -180…180 */
const hueStep = (a, b) => ((((b - a) % 360) + 540) % 360) - 180;

export async function loadColorTimeline(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`colour timeline ${url}: ${res.status}`);
  const { duration, keyframes } = await res.json();
  if (!keyframes?.length) throw new Error(`colour timeline ${url}: no keyframes`);
  return { duration, keyframes: [...keyframes].sort((a, b) => a.t - b.t) };
}

export const firstColor = (tl) => ({ h: tl.keyframes[0].h, s: tl.keyframes[0].s });

/* the colour at time t (seconds), interpolated between the two nearest keyframes */
export function colorAt(tl, t) {
  const k = tl.keyframes;
  if (t <= k[0].t) return firstColor(tl);
  for (let i = 1; i < k.length; i++) {
    if (t > k[i].t) continue;
    const a = k[i - 1], b = k[i], f = (t - a.t) / (b.t - a.t || 1);
    return { h: wrapHue(a.h + hueStep(a.h, b.h) * f), s: a.s + (b.s - a.s) * f };
  }
  const last = k[k.length - 1];
  return { h: last.h, s: last.s };
}

/* one easing step: move `amount` (0-1) of the way from the shown colour to the target */
export const easeColor = (shown, target, amount) => ({
  h: wrapHue(shown.h + hueStep(shown.h, target.h) * amount),
  s: shown.s + (target.s - shown.s) * amount
});
