/* The comment pill above the race stats (src/ui/runComments.js). Edit freely. Switched on and off by COMMENTS_ENABLED
   in src/content/site.js.
   One line per stretch of the track, keyed by stretch: "start" from the start line to the first flag, then each
   station's line (its label in lower case, src/content/stations.js) from just after its flag to the next one; the
   last, after Contact, runs to the lap line. A new lap is back to "start".
   Each line must fit on one line on a 360 px phone (about 230 px of 13 px Archivo Medium, ~40 characters). */
export const COMMENTS = {
  start: "Scroll to know some facts about me.",
  work: "Keep running, you motivate me.",
  playground: "Okay, you're officially my pacer.",
  about: "Halfway there. You're doing great.",
  resume: "Still scrolling? I'd fit well on your team.",
  contact: "Lap complete. You just made my day."
};
