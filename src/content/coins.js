/* Coins on the island track (src/scene/coins.js): a few stats to collect on the run-up to a station, each a teaser
   for that station's banner card. Per station, in the order she reaches them; the last coin sits a few metres before
   the station's flag. Add a station here (its key from src/content/stations.js) and its coins appear on the track.
   { station, coins: [{ value, label }] }: value = the amber number on the chip, label = what it measures */
export const COINS = [
  {
    station: "work",
    coins: [
      { value: "3.9K", label: "active users" },
      { value: "−15%", label: "dead clicks" },
      { value: "93.6%", label: "task success" }
    ]
  }
];
