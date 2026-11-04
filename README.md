# Purvasha Choudhari — Portfolio (Marine Drive 10K)

A 3D portfolio built with Three.js and Vite. Run along Marine Drive. Each KM gantry opens a section, and the finish line is Contact.

## Run locally

```bash
npm install      # once
npm run dev      # local dev server with hot reload
npm run build    # production build into dist/
npm run preview  # serve the built site
```

Edit copy in `src/content/` (`sections.js` for dialog content, `stations.js` for checkpoint names, colours and lines). The 3D scene lives in `src/scene/`, the avatar in `src/runner/`, and the HUD and dialogs in `src/ui/` and `src/styles/`.

## Deploy (GitHub Pages + custom domain)

1. Push this project to a GitHub repo on the `main` branch. `.github/workflows/deploy.yml` builds and publishes on every push.
2. In the repo, go to **Settings → Pages → Source** and choose **GitHub Actions**.
3. Replace `YOURDOMAIN.com` in `public/CNAME` with your domain, and enter the same domain under **Settings → Pages → Custom domain**.
4. In Hostinger DNS for the domain:
   - Four **A** records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - One **CNAME** record for `www` → `<github-username>.github.io`
5. Once the DNS check passes, tick **Enforce HTTPS** on the Pages settings page.
