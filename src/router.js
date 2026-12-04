import { CASES } from "./content/cases/index.js";

/* History API routes:  /  /work  /work/<slug>  /about  /playground  /resume  (anything else = not found).
   /ar is the Playground's old address: it resolves to /playground, and the address bar is corrected (initRouter, navigate).
   A case with comingSoon: true (its content file) isn't reachable yet: /work/<slug> resolves to /work the same way.
   On GitHub Pages, deep links load through 404.html (a copy of index.html made at build time; see vite.config.js). */
export function match(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return { name: "island", path };
  if (path === "/work") return { name: "work", path };
  if (path === "/about") return { name: "about", path };
  if (path === "/playground" || path === "/ar") return { name: "playground", path: "/playground" };
  if (path === "/resume") return { name: "resume", path };
  const m = path.match(/^\/work\/([\w-]+)$/);
  if (m && CASES[m[1]]?.comingSoon) return { name: "work", path: "/work" };
  if (m && CASES[m[1]]) return { name: "case", path, slug: m[1] };
  return { name: "notfound", path };
}

let onRoute = () => {}, titleOf = () => document.title;
export const currentRoute = () => match(location.pathname);

/* go to a path as a new history entry (no-op if already there) */
export function navigate(path) {
  const to = match(path);
  if (to.path === currentRoute().path) return;
  document.title = titleOf(to);   // before the address changes: analytics (src/analytics.js) reads it on pushState
  history.pushState({ prev: currentRoute().path }, "", to.path);   // prev: the page this step came from (the case study back button)
  onRoute(to, { pop: false });
}

/* handler(route, opts): show the route. title(route): its browser tab title, set on every route change */
export function initRouter(handler, title) {
  onRoute = handler; titleOf = title;
  history.scrollRestoration = "manual";
  /* tidy a trailing slash in the address bar */
  const r = currentRoute();
  if (r.path !== location.pathname) history.replaceState(null, "", r.path + location.search + location.hash);
  /* a case study opened directly: put Work in the history under it, so the browser's Back (and the back button) go to Work */
  if (r.name === "case" && !history.state?.prev) {
    const rest = location.search + location.hash;
    history.replaceState(null, "", "/work");
    history.pushState({ prev: "/work" }, "", r.path + rest);
  }
  window.addEventListener("popstate", () => { const to = currentRoute(); document.title = titleOf(to); onRoute(to, { pop: true }); });
  /* same-site links to app pages navigate without reloading (new-tab / modified clicks and files like the PDF work normally) */
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a || a.target || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || /\.\w+$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.hash) return;   // in-page anchor
    e.preventDefault();
    navigate(url.pathname);
  });
  document.title = titleOf(r);
  onRoute(r, { initial: true });
}
