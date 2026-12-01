/* Coins round the island track (src/scene/coins.js) and their messages (src/ui/coinMessage.js). Edit freely.
   Switched on and off by COINS_ENABLED in src/content/site.js.

   layout:   perStation  coins on each station's stretch: the track from the previous station's flag to this one's
                         (every station in src/content/stations.js), spread evenly over what the clear zones leave:
                         3 coins sit at 25%, 50% and 75% of it
             clearAfter  metres kept free after the previous flag
             clearBefore metres kept free before this flag, so coins never crowd the banner moments
             height      how high the coins float above the path (m), the same for every coin
   messages: first       the first coin of the visit (once per visit)
             milestones  when that many coins have been collected in the current lap (each once per lap)
             lap         every coin of a lap collected (once per lap) */
export const COIN_LAYOUT = { perStation: 3, clearAfter: 8, clearBefore: 8, height: 0.6 };

export const COIN_MESSAGES = {
  first: "The more you run, the more you motivate me 🏃‍♀️",
  milestones: [
    { at: 5, text: "Okay, you're officially my pacer." },
    { at: 10, text: "Better than coffee. And I'd know: 0 coffees, ever." }
  ],
  lap: "Lap complete. You just made my day ✨"
};
