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
export const RESUME = "/assets/resume/Purvasha_Choudhari_Resume.pdf";   // the PDF the /resume page and the island's Resume card download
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
/* the Contact pop-up. analytics: the small line under its links, shown only while GA4_ID (below) is set */
export const CONTACT = { title: "Say hello", analytics: "This site uses anonymous analytics to improve it." };

/* Google Analytics 4: the web stream's measurement ID. Empty = no analytics at all (src/analytics.js) */
export const GA4_ID = "G-0LYRTJJZ9M";

/* the Feedback tab (right edge, every page) and its panel (src/ui/feedback.js). Submissions go to a Google Sheet through
   an Apps Script web app: paste its deployment's /exec URL here. Until it's a real https:// address (empty, or still the
   placeholder) there's no Feedback tab and none of its code is loaded */
export const FEEDBACK_URL = "https://script.google.com/macros/s/AKfycbyCPG8j3RiyM76Zg2JQd-HEBHcJEaqcl9Bpu4qY9oRLsxt7vUeu46892WvrNR624vfA/exec";
export const FEEDBACK_ON = /^https:\/\//.test(FEEDBACK_URL.trim());
export const FEEDBACK = {
  tab: "Feedback",
  title: "Help me improve this portfolio",
  types: ["Glitch", "Idea", "Love this", "Confusing"],
  message: "What happened, or what could be better?",   // the message box's placeholder (and its accessible name)
  email: "Email for a reply (optional)",                 // the email box's placeholder (and its accessible name)
  mic: "Speak your feedback",          // the mic button in the message box (only where the browser can do speech to text)
  listening: "Listening…",             // the message box's placeholder while the mic is on
  micBlocked: "Mic blocked. You can type instead.",
  micMissed: "Didn't catch that, try again.",
  send: "Send",
  sending: "Sending…",
  success: "Got it, thank you!",
  error: "Something went wrong, try again.",
  retry: "Try again"
};

/* /playground: see content/playground.js */

/* /resume: see content/resume.js */

/* any address that isn't a page */
export const NOT_FOUND = { title: "Not found", heading: "This page doesn't exist", body: "The link may be old or mistyped." };

/* browser tab titles: "<page> · <name>" on inner pages, HOME_TITLE on the island (also index.html's <title>) */
export const SITE_NAME = "Purvasha Choudhari";
export const HOME_TITLE = `${SITE_NAME} · Product Designer`;
