/* Coins round the island track (src/scene/coins.js) and the comment pill above the race stats
   (src/ui/coinMessage.js). Edit freely. Switched on and off by COINS_ENABLED in src/content/site.js.

   layout:   perStation  coins on each station's stretch: the track from the previous station's flag to this one's
                         (every station in src/content/stations.js), spread evenly over what the clear zones leave:
                         3 coins sit at 25%, 50% and 75% of it
             clearAfter  metres kept free after the previous flag
             clearBefore metres kept free before this flag, so coins never crowd the banner moments
             height      how high the coins float above the path (m), the same for every coin
             start       the first stretch runs from her start line instead: `count` coins, the first `ahead` m in front
                         of her, the rest spread evenly up to the clear zone before the first flag; never within `clear`
                         m of the start line
   messages: idle        the comment from the moment the camera has landed, and again at every new lap
             stations    each station's comment (by its key), shown when the first coin of its stretch is collected and
                         kept until the next station's first coin */
export const COIN_LAYOUT = { perStation: 3, clearAfter: 8, clearBefore: 8, height: 0.6, start: { count: 2, ahead: 4, clear: 2 } };

export const COIN_MESSAGES = {
  idle: "Scroll to run. Collect the coins.",
  stations: {
    work: "The more you run, the more you motivate me.",
    lenses: "Okay, you're officially my pacer.",   // the Playground station
    about: "Better than coffee. And I'd know: 0 coffees, ever.",
    resume: "Still scrolling? I'd fit well on your team.",
    contact: "Lap complete. You just made my day."
  }
};
