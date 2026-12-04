import { GA4_ID, RESUME, isSet } from "./content/site.js";

/* Google Analytics 4 (GA4_ID in src/content/site.js). Only in a production build served from a real host (never in
   `npm run dev`, nor a build previewed on localhost), and only once GA4_ID is set. gtag.js itself loads async after the
   page's load event, so it never competes with the preloader; anything tracked before then waits in dataLayer.
   Page views: none sent from here. GA4's enhanced measurement picks up each route change from the History API
   (router.js pushState), reading document.title, which the router sets just before the address changes.
   Events carry no personal data: never feedback text or email addresses. */
export const ANALYTICS_ON = isSet(GA4_ID) && import.meta.env.PROD && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

/* a custom event, e.g. track("playground_tab", { tab: "build-diary" }). A no-op when analytics is off */
export function track(name, params) {
  if (ANALYTICS_ON) window.gtag("event", name, params);
}

if (ANALYTICS_ON) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };   // gtag.js reads arguments objects, not arrays
  window.gtag("js", new Date());
  window.gtag("config", GA4_ID);
  const load = () => {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`;
    document.head.appendChild(s);
  };
  if (document.readyState === "complete") load(); else window.addEventListener("load", load, { once: true });

  /* the resume PDF, from any link to it (the /resume page's buttons, the island's Resume card) */
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (a && new URL(a.href, location.href).pathname === RESUME) track("resume_download");
  }, true);
}
