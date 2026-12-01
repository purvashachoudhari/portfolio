/* Coins round the island track (src/scene/coins.js) and their messages (src/ui/coinMessage.js). Edit freely.
   Switched on and off by COINS_ENABLED in src/content/site.js.

   layout:   spacing  metres between coins along the runner's line
             clear    no coins within this many metres of a station's flag, so the banner moments stay clean
             height   how high the coins float above the path (m)
   messages: first       the first coin of the visit (once per visit)
             milestones  when that many coins have been collected in the current lap (each once per lap)
             lap         every coin of a lap collected (once per lap) */
export const COIN_LAYOUT = { spacing: 3, clear: 4, height: 0.6 };

export const COIN_MESSAGES = {
  first: "The more you run, the more you motivate me 🏃‍♀️",
  milestones: [
    { at: 5, text: "Okay, you're officially my pacer." },
    { at: 10, text: "Better than coffee. And I'd know: 0 coffees, ever." }
  ],
  lap: "Lap complete. You just made my day ✨"
};
