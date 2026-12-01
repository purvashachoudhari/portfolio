/* Site-wide bits — edit freely */

/* the collectible coins round the island track (src/scene/coins.js, layout in src/content/coins.js). false: none of
   their code is loaded (no meshes, sparkles, per-frame work or listeners) */
export const COINS_ENABLED = false;
/* the comment pill above the race stats, its line changing with the stretch of track she's on (src/ui/runComments.js,
   copy in src/content/comments.js). Independent of the coins. false: none of its code is loaded */
export const COMMENTS_ENABLED = true;

/* the blue ticker across the top of every inner page (not the island); it scrolls slowly on a loop */
export const TICKER = ["Product designer", "8× hackathon winner", "3 registered designs", "15 events hosted", "60+ students trained"];

/* the top-right nav, in order (page ⇄ page, the title rolls up when moving right in this list, down when moving left).
   icon = a file in public/icons/. Contact opens the pop-up. */
export const RESUME = "/resume.pdf";   // put the file at public/resume.pdf; the /resume page shows it
export const NAV = [
  { key: "island", label: "Island", href: "/", icon: "/icons/island.svg" },
  { key: "work", label: "Work", href: "/work", icon: "/icons/work.svg" },
  { key: "playground", label: "Playground", href: "/playground", icon: "/icons/ar.svg" },
  { key: "about", label: "About", href: "/about", icon: "/icons/about.svg" },
  { key: "resume", label: "Resume", href: "/resume", icon: "/icons/resume.svg" },
  { key: "contact", label: "Contact", icon: "/icons/contact.svg" }
];

/* a value that's been filled in (not empty). Anything left empty here is hidden wherever it would show, and appears on
   its own once filled */
export const isSet = (v) => typeof v === "string" && v.trim() !== "";

/* the contact addresses: the one source for the Contact pop-up (below) and the Contact banner's card (src/content/stations.js).
   Empty = that link is hidden in both. email: "mailto:you@example.com"; instagram: the profile URL */
export const CONTACT_URLS = {
  email: "mailto:purvasha.choudhari@gmail.com",
  linkedin: "https://www.linkedin.com/in/purvashachoudhari/",
  instagram: "https://www.instagram.com/pc_2504/"
};
/* the Contact pop-up's links, in order (src/ui/contact.js). Only the label shows, never the address, followed by the ↗
   arrow (an inline SVG, src/ui/html.js arrowNE). external: opens in a new tab; otherwise (mailto) the mail app.
   ariaLabel: what screen readers announce (it starts with the visible label) */
export const CONTACT_LINKS = [
  { label: "LinkedIn", href: CONTACT_URLS.linkedin, external: true, ariaLabel: "LinkedIn profile (opens in new tab)" },
  { label: "Instagram", href: CONTACT_URLS.instagram, external: true, ariaLabel: "Instagram profile (opens in new tab)" },
  { label: "Email", href: CONTACT_URLS.email, external: false, ariaLabel: "Email Purvasha" }
].filter((l) => isSet(l.href));
/* the Contact pop-up */
export const CONTACT = { title: "Say hello" };

/* the Feedback tab (right edge, every page) and its panel (src/ui/feedback.js). Submissions go to Formspree: make a
   form at formspree.io and put its id here. Empty = no Feedback tab (none of its code is loaded) */
export const FORMSPREE_ID = "";
export const FEEDBACK_ENDPOINT = isSet(FORMSPREE_ID) ? `https://formspree.io/f/${FORMSPREE_ID.trim()}` : "";
export const FEEDBACK = {
  tab: "Feedback",
  title: "Help me improve this portfolio",
  types: ["Glitch", "Idea", "Love this", "Confusing"],
  message: "What happened, or what could be better?",
  email: "Email, if you'd like a reply",
  send: "Send",
  sending: "Sending…",
  success: "Logged! You just helped me run a faster lap 🏃‍♀️",
  error: "That didn't go through. Check your connection and try again.",
  retry: "Try again"
};

/* /playground: see content/playground.js */

/* /resume */
export const RESUME_PAGE = {
  title: "Resume",
  download: "Download resume",
  open: "Open in a new tab",
  frameTitle: "Resume (PDF)",
  missingHeading: "Resume coming soon",
  missingBody: "The PDF isn't up yet. Check back soon, or say hello through Contact."
};

/* any address that isn't a page */
export const NOT_FOUND = { title: "Not found", heading: "This page doesn't exist", body: "The link may be old or mistyped." };

/* browser tab titles: "<page> — <name>" */
export const SITE_NAME = "Purvasha Choudhari";
