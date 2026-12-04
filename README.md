# Purvasha Choudhari — Portfolio (Marine Drive 10K)

A 3D portfolio built with Three.js and Vite. Run along Marine Drive. Each KM gantry opens a section, and the finish line is Contact.

## Run locally

```bash
npm install      # once
npm run dev      # local dev server with hot reload
npm run build    # production build into dist/
npm run preview  # serve the built site
```

Edit copy in `src/content/`:
- `work.js` — the Work page cards (`/work`); `cases/` — case studies (`/work/<slug>`, e.g. `cases/meramonitor.js`)
- `about.js` — the About page (`/about`)
- `site.js` — the top ticker, the nav (and resume path), the Contact pop-up links, the Google Analytics ID (`GA4_ID`; empty = no analytics), the AR "Coming soon" page
- `hero.js`, `stations.js` — the 3D island's hero text and checkpoint gates

Images are light-blue placeholders until you set an `image` path (put files under `public/`). The resume link expects `public/resume.pdf`.

Routes use the History API (`/`, `/work`, `/work/<slug>`, `/about`, `/ar`). The build copies `index.html` to `404.html` so deep links work on GitHub Pages. The 3D island (`src/scene/island.js`, `src/scene/`, `src/scene/runner/`) loads only on `/` or when Island is clicked; inner pages live in `src/ui/` (`shell.js` has the transitions, tuning in `src/motion.js`) and `src/styles/page.css`.

## Deploy (GitHub Pages + custom domain)

1. Push this project to a GitHub repo on the `main` branch. `.github/workflows/deploy.yml` builds and publishes on every push.
2. In the repo, go to **Settings → Pages → Source** and choose **GitHub Actions**.
3. Replace `YOURDOMAIN.com` in `public/CNAME` with your domain, and enter the same domain under **Settings → Pages → Custom domain**.
4. In Hostinger DNS for the domain:
   - Four **A** records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - One **CNAME** record for `www` → `<github-username>.github.io`
5. Once the DNS check passes, tick **Enforce HTTPS** on the Pages settings page.
