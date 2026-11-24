/* shared race state: position along the course, speed, auto-run target */
/* inner page over the island: page = its route name while open or animating (island input off);
   covered = the sheet fully covers the island (its loop stops); modal = the Contact pop-up is open */
export const ui = { page: null, covered: false, modal: false };
export const run = { s: 0, v: 0, auto: null, target: null, raceTime: 0, activeStation: null };
/* scroll/swipe target: distance set directly by input, eased visually, never coasting */
