import { CASES } from "./content/cases/index.js";

/* History API routes:  /  /work  /work/<slug>  /about  /ar  /resume  (anything else = not found).
   On GitHub Pages, deep links load through 404.html (a copy of index.html made at build time; see vite.config.js). */
export function match(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return { name: "island", path };
  if (path === "/work") return { name: "work", path };
  if (path === "/about") return { name: "about", path };
  if (path === "/ar") return { name: "ar", path };
  if (path === "/resume") return { name: "resume", path };
  const m = path.match(/^\/work\/([\w-]+)$/);
  if (m && CASES[m[1]]) return { name: "case", path, slug: m[1] };
  return { name: "notfound", path };
}

let onRoute = () => {};
export const currentRoute = () => match(location.pathname);

/* go to a path as a new history entry (no-op if already there) */
export function navigate(path) {
  const to = match(path);
  if (to.path === currentRoute().path) return;
  history.pushState(null, "", to.path);
  onRoute(to, { pop: false });
}

export function initRouter(handler) {
  onRoute = handler;
  history.scrollRestoration = "manual";
  /* tidy a trailing slash in the address bar */
  const r = currentRoute();
  if (r.path !== location.pathname) history.replaceState(null, "", r.path + location.search + location.hash);
  window.addEventListener("popstate", () => onRoute(currentRoute(), { pop: true }));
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
  onRoute(r, { initial: true });
}
