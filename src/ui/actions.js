import { navigate } from "../router.js";
import { openContact } from "./contact.js";
import { RESUME } from "../content/site.js";

/* what the island's gates ("View Work ↵" pill / Enter) open, by station key (src/content/stations.js) */
const ROUTES = { work: "/work", lenses: "/ar", about: "/about" };
export function openSection(key, from) {
  if (ROUTES[key]) return navigate(ROUTES[key]);
  if (key === "resume") return window.open(RESUME, "_blank", "noopener");
  if (key === "contact") return openContact(from);
}
