# KĀLIX Services

Marketing / sales site for `services.kalixsystems.com` — guides prospective
services customers through what KĀLIX Systems offers, how engagements work,
proof of past work, and a detailed project intake form.

Built with React + Vite. The look (paper and ink, one orange accent, Archivo +
IBM Plex Mono) lives in `src/styles/site.css`. The home hero is a live,
real-scale three.js scene per industry (`src/three/heroScene.js`), loaded lazily
after a poster image; phones, slow connections and machines without WebGL keep
the poster.

## Pages

- `/` — Home
- `/services` — what we build, plus one section per industry (`#manufacturing`, …)
- `/process` — how engagements are run, FAQ
- `/case-studies` — proof of work
- `/about` — company + founders
- `/contact` — project intake form (see setup below)

## Setup

```bash
npm install
npm run dev       # local dev server
npm run build     # production build -> dist/
```

## 3D assets

`public/3d/` holds the hero's models (`.glb`), textures (`.webp`), sky (`.hdr`)
and pre-rendered stills (poster and industry cards). Models and textures are
CC0 from [Poly Haven](https://polyhaven.com). Copy lives in `src/data/content.js`.

## Config

- **Contact form** posts to Formspree via `FORMSPREE_ENDPOINT` in
  [src/pages/Contact.jsx](src/pages/Contact.jsx).
- **Direct contact emails** shown in the footer and Contact page are
  `atharva@kalixsystems.com` and `devyansh@kalixsystems.com`.

## Deploy

Hosted on Vercel. `services.kalixsystems.com` is pointed at the deployment
via a CNAME record in Namecheap DNS (kalixsystems.com's registrar). Build
command `npm run build`, output directory `dist`.
