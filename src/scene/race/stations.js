import { STATIONS } from "../../content/stations.js";
import { L, at } from "../course.js";
import { gantry } from "./gantries.js";

/* five gates evenly spaced round the loop; Contact is the finish */
export const stations = STATIONS.map((st, i) => {
  const s = (L * (i + 0.5)) / STATIONS.length;
  const { group, bannerBottom } = gantry(st, at(s), s);
  /* the "View X" pill hangs just under the centre of the banner */
  return { ...st, s, board: group, anchorY: bannerBottom, below: true, idx: i };
});
export const finishGate = stations[stations.length - 1];
