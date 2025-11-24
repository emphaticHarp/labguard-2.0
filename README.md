# LabGuard 2.0

LabGuard 2.0 is a static front-end prototype for a laboratory safety dashboard. It demonstrates a polished, modern UI for real-time sensor monitoring, controls, activity logs and emergency actions. This repository contains only the frontend (HTML/CSS/JavaScript) and is intended to be served as static files.

## Highlights

- Modern, glassmorphism-inspired UI with ambient gradients and animated touches
- Responsive login page with floating labels and video background
- Dashboard with simulated real-time sensor updates (temperature, humidity, gas, fire, motion)
- Visual components: cards, gradient progress bars, toggle switches, charts (Chart.js)
- Accessibility improvements: skip-links, aria-live toasts, role=dialog on modals, focus-visible outlines
- Theme toggle (light / dark) persisted to localStorage
- Defensive JS: scripts check for DOM elements before manipulating them so page-specific scripts can safely be loaded on any page

## Project structure

- `index.html` — landing/redirect page
- `html/` — main pages: `login.html`, `dashboard.html`, and an internal `index.html`
- `css/` — stylesheet modules (base, style, login, dashboard, controls, etc.)
- `js/` — frontend logic (`dashboard.js`, `login.js`, `script.js`, `theme.js`, plus chart/notification helpers)
- `assets/` — media used by the UI (videos, logo)

## Run locally

This is a static site — open the pages directly or serve via a simple HTTP server (recommended so relative paths and media load correctly).

Using Python (works on Windows PowerShell):

```powershell
cd "c:\Users\soumy\OneDrive\Desktop\AQUAR"
python -m http.server 8000
# Then open http://localhost:8000/html/login.html in your browser
```

Or using Node.js `http-server` (if installed):

```powershell
npx http-server -c-1
# Open the URL printed by http-server
```

Notes:
- Default demo credentials (frontend-only) used in the prototype: `admin` / `admin123`.
- The login flow and entire authorization in this project are client-side only for demo purposes. Do NOT use this pattern for production.

## Deploy to GitHub Pages

1. Push this repository to GitHub (on branch `main`).
2. In the repository Settings -> Pages, set the source to `main` branch and `/ (root)` or `/docs` depending on where you want to serve from.
3. Save — GitHub Pages will publish your static site. Use `https://<username>.github.io/<repo>/html/login.html` to view the login page if you publish from root.

Alternatively, use a static host like Netlify or Vercel and point it at the repository.

## Accessibility & UX notes

- Skip links and visible focus styles help keyboard users navigate quickly.
- Toast notifications are announced via `aria-live="polite"`.
- Modals include `role="dialog"` and `aria-labelledby`. A full focus trap should be implemented if the site uses many modal interactions (I can add that next).
- Animations respect `prefers-reduced-motion`.

## Next recommended frontend tasks

- Add focus-trap and return-focus behavior for modals (improves keyboard UX).
- Improve Chart.js styling (light/dark themes, gradient fills, tooltips).
- Optimize assets: convert large MP4s to WebM and add poster images for faster load.
- Replace client-side authentication with server-backed login (requires backend).

## Contributing

This project is a prototype. If you'd like me to continue polishing the frontend (charts, logs, modal focus-trap, responsive refinements), tell me which area to prioritize.

## License

MIT — feel free to reuse and adapt the UI for demos and prototypes. No warranty.

---

Generated/updated by frontend work on LabGuard 2.0. For questions about running or deploying, open an issue or message the maintainer.
