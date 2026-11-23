/* shared race state: position along the course, speed, auto-run target */
/* section page over the island: page = its key while open or animating (island paused); covered = fully open (island not rendered) */
export const ui = { page: null, covered: false };
export const run = { s: 0, v: 0, auto: null, target: null, raceTime: 0, activeStation: null };
/* scroll/swipe target: distance set directly by input, eased visually, never coasting */
