/* shared race state: position along the course, speed, auto-run target */
export const run = { s: 0, v: 0, auto: null, target: null, raceTime: 0, activeStation: null };
/* scroll/swipe target: distance set directly by input, eased visually, never coasting */
