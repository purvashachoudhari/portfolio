import { STATIONS } from "../../content/stations.js";
import { L, at } from "../course.js";
import { gantry } from "./gantries.js";
import { standee } from "./standee.js";

/* five checkpoints evenly spaced round the loop; Contact is the finish.
   style "gantry": a pole banner across the path, its "View X" pill hung just under the banner (anchorY).
   style "standee": a pole banner on the lawn just outside the seawall, by the checkpoint, its data card and pill (ui) beside it. */
export const stations = STATIONS.map((st, i) => {
  const s = (L * (i + 0.5)) / STATIONS.length, q = at(s);
  if (st.style === "standee") {
    const { group, ui } = standee({ ...st, s });
    return { ...st, s, board: group, ui, idx: i };
  }
  const { group, bannerBottom } = gantry(st, q, s);
  return { ...st, s, board: group, anchorY: bannerBottom, idx: i };
});
export const finishGate = stations[stations.length - 1];
