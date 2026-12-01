# Online Order Simulator

A responsive, installable demo app for practicing an online order workflow.

## Files

- `index.html` — app structure
- `style.css` — responsive styling
- `app.js` — sample products, cart, totals, order status flow, and local saving
- `manifest.json` and `service-worker.js` — install and offline support
- `icon-192.png` and `icon-512.png` — app icons

## Run locally

Open `index.html` in a browser for a quick preview. For install and offline testing, serve the folder from `localhost` using VS Code Live Server or another local web server.

## Publish with GitHub Pages

Upload every file in this folder to the root of a public GitHub repository. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, then save. The app uses relative paths so it also works from a project URL such as `https://USERNAME.github.io/REPOSITORY/`.

After publishing, open the site once while online so the service worker can cache the app files. The sample catalog and order are stored in this browser on this device; there is no payment or cloud account system.

## Install

- Android: open the published HTTPS URL in Chrome and choose **Install app** or use the in-app install button when Chrome offers it.
- iPhone: open the URL in Safari, tap **Share**, then **Add to Home Screen**.
