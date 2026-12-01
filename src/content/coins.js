/* Coins round the island track (src/scene/coins.js). Edit freely. Switched on and off by COINS_ENABLED in
   src/content/site.js. (The comment pill is separate: src/content/comments.js.)

   layout:   perStation  coins on each station's stretch: the track from the previous station's flag to this one's
                         (every station in src/content/stations.js), spread evenly over what the clear zones leave:
                         3 coins sit at 25%, 50% and 75% of it
             clearAfter  metres kept free after the previous flag
             clearBefore metres kept free before this flag, so coins never crowd the banner moments
             height      how high the coins float above the path (m), the same for every coin
             start       the first stretch runs from her start line instead: `count` coins, spaced like the other
                         stretches' coins (the first that far in front of her), then the clear zone before the first flag */
export const COIN_LAYOUT = { perStation: 3, clearAfter: 8, clearBefore: 8, height: 0.6, start: { count: 2 } };

