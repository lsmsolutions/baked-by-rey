# Baked by Rey

Static, mobile-first product catalog and build-a-box ordering experience published at [bakedbyrey.com](https://bakedbyrey.com/).

## Run locally

Because the site uses native JavaScript modules, serve the folder with any static server:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Content to confirm before publishing

- Product prices in `src/data/products.js` are provisional (`$5.00` each).
- Confirm all product names with the client.
- Confirm the WhatsApp number and international country code in `src/data/products.js`.
- Confirm pickup workflow and whether a minimum lead time is required.
- Replace generated images with final product photography when available.

## GitHub Pages

This project has no build step. Publish from the repository root through **Settings → Pages → Deploy from a branch**.

The custom domain is configured through the root `CNAME` file and GoDaddy DNS. Both `bakedbyrey.com` and `www.bakedbyrey.com` point to GitHub Pages, with HTTPS enforced.

The printable and shareable QR files in `assets/qr/` open `https://bakedbyrey.com/`.
