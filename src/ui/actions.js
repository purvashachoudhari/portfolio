import { navigate } from "../router.js";
import { openContact } from "./contact.js";

/* what the island's gates ("View Work →" pill / Enter) open, by station key (src/content/stations.js) */
const ROUTES = { work: "/work", lenses: "/playground", resume: "/resume", about: "/about" };
export function openSection(key, from) {
  if (ROUTES[key]) return navigate(ROUTES[key]);
  if (key === "contact") return openContact(from);
}
