/* Coins round the island track (src/scene/coins.js) and their messages (src/ui/coinMessage.js). Edit freely.
   Switched on and off by COINS_ENABLED in src/content/site.js.

   layout:   perStation  coins in each station's trio, on the run-up to its flag (every station in src/content/stations.js)
             spacing     metres between the coins of a trio
             before      metres from the last coin of a trio to its station's flag
             height      how high the coins float above the path (m)
   messages: first       the first coin of the visit (once per visit)
             milestones  when that many coins have been collected in the current lap (each once per lap)
             lap         every coin of a lap collected (once per lap) */
export const COIN_LAYOUT = { perStation: 3, spacing: 2.5, before: 7, height: 0.6 };

export const COIN_MESSAGES = {
  first: "The more you run, the more you motivate me 🏃‍♀️",
  milestones: [
    { at: 5, text: "Okay, you're officially my pacer." },
    { at: 10, text: "Better than coffee. And I'd know: 0 coffees, ever." }
  ],
  lap: "Lap complete. You just made my day ✨"
};
