# Johan Colaco — 3D Portfolio

An interactive portfolio built with Next.js 15, React 19, TypeScript, Tailwind CSS, Three.js via React Three Fiber and Drei, GSAP ScrollTrigger, Framer Motion and Lenis.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Production:

```bash
npm run build
npm start            # serves the production build on :3000
npm run typecheck    # optional: strict TypeScript check
```

Requires Node.js 18.18+ (tested on Node 24).

## Editing content

**All text, links and data live in one file: [`src/content/portfolio.ts`](src/content/portfolio.ts).**

| What | Where in `portfolio.ts` |
| --- | --- |
| LinkedIn / GitHub URLs | `profile.linkedin`, `profile.github` (currently `null`) |
| Show phone number publicly | `profile.showPhone` (currently `false`) |
| Portrait photo | `profile.portrait`, file in `public/gallery/` |
| Project repo / live demo links | `projects[i].github`, `projects[i].live` |
| Project screenshots | `projects[i].screenshots`, files in `public/gallery/projects/` |
| "Technical challenges" text | `projects[i].challenges` (**review**: drafted from resume bullets) |
| Hardware capabilities | `hardware.capabilities`; set `confirmed: false` to hide any you haven't done |
| PCB gallery (screenshots, schematics, STEP, Gerbers) | `hardware.gallery`, files in `public/gallery/pcb/` |
| Certificate images / credential links | `certifications[i].image`, `certifications[i].credentialUrl` |

Links left as `null` are **hidden in production**. In `npm run dev` they appear as dashed amber "+ add …" hints, so you can see what's missing.

The resume is served from `public/resume.pdf`. Replace that file to update it. Note: it includes your phone number.

## Project structure

```
src/
  app/
    layout.tsx            fonts, SEO metadata, JSON-LD
    page.tsx              section order
    api/contact/route.ts  contact form endpoint (Resend)
    opengraph-image.tsx   generated social preview image
    robots.ts, sitemap.ts, icon.svg, error.tsx, not-found.tsx
  content/portfolio.ts    ← all editable content
  components/
    sections/             Loader, Nav, Hero, About, Projects, HardwareLab,
                          TechEcosystem, Infrastructure, Education, Strengths,
                          Terminal, Contact, Footer
    projects/             interactive project previews (FinCore dashboard +
                          architecture, chat, pharmacy, store, awareness)
    three/                WebGL scenes: Raspberry Pi 5 hero, motherboard (About), PCB viewer,
                          processor, shared parts/materials (incl. spinning Fan),
                          Scene3D.tsx (lazy loading + fallbacks)
    ui/                   MagneticButton, TiltCard, Reveal, Cursor, Monogram,
                          BrandIcon, Placeholder, LinkOrHint, CanvasBoundary
    providers/            Lenis smooth scroll + GSAP ticker
  hooks/                  reduced motion, WebGL detection, viewport, active section
public/
  resume.pdf
  gallery/{pcb,certificates,projects}/
```

## Contact form

The form posts to `/api/contact`, which sends email through [Resend](https://resend.com).

1. Create a Resend account and an API key.
2. Copy `.env.example` to `.env.local` and set `RESEND_API_KEY`.
3. For testing, `CONTACT_FROM_EMAIL=Portfolio <onboarding@resend.dev>` works but only delivers to your Resend account email. For production, verify a domain in Resend and use an address on it.

When `RESEND_API_KEY` is **not** set, the endpoint returns 503. The form then tells the visitor plainly that it isn't connected and offers a pre-filled `mailto:` link. It never shows a fake "sent" message. The endpoint validates input, escapes HTML, has a honeypot field and a simple rate limit.

To use another provider (Formspree, EmailJS, SendGrid…), replace the `fetch` call in `src/app/api/contact/route.ts`.

## Deploying to Vercel

1. Push this folder to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository. The framework is auto-detected as Next.js.
3. Add the environment variables `NEXT_PUBLIC_SITE_URL` (your final URL), `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL`.
4. Deploy.

Or use the CLI: `npm i -g vercel && vercel --prod`.

`NEXT_PUBLIC_SITE_URL` drives canonical URLs, Open Graph, `robots.txt` and `sitemap.xml`. Set it before the production deploy.

## Hosting on a Raspberry Pi 5 (Docker)

The repo includes a multi-stage `Dockerfile` (Node 22 Alpine, runs on `linux/arm64`), a `docker-compose.yml` and a `.dockerignore`. `next.config.mjs` uses `output: "standalone"`, so the final image holds only the compiled server, static files and `public/`. It runs as a non-root user and includes a health check.

**1. Prepare the Pi** (64-bit Raspberry Pi OS):

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER   # log out and back in afterwards
```

**2. Copy the project to the Pi** (git clone, or `scp`/`rsync` this folder), then:

```bash
cp .env.example .env            # add RESEND_API_KEY etc. if you want the contact form live
export NEXT_PUBLIC_SITE_URL=https://your-domain.com
docker compose up -d --build    # first build takes a few minutes on the Pi
```

The site is now on `http://<pi-ip>:7887`. The container restarts automatically after reboots (`restart: unless-stopped`).

**Useful commands:**

```bash
docker compose logs -f          # live logs
docker compose ps               # status + health
git pull && docker compose up -d --build   # deploy an update
docker image prune -f           # clean old images
```

**Without Compose:**

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://your-domain.com -t portfolio .
docker run -d --name portfolio -p 7887:7887 --env-file .env --restart unless-stopped portfolio
```

**Building on a faster machine instead** (optional): `docker buildx build --platform linux/arm64 -t youruser/portfolio:latest --push .`, then `docker pull` on the Pi.

**Exposing it publicly:** the same approach as FinCore ERP. Point a Cloudflare Tunnel (`cloudflared`) at `http://localhost:7887`, or put Nginx in front as a reverse proxy. Nothing needs to be port-forwarded on your router.

## Hardware Lab: using your own board

The PCB viewer currently shows an **illustrative** microcontroller breakout, clearly labelled as such on the page. To show a real board:

- **Simple:** add KiCad screenshots, schematic PDFs/PNGs, STEP and Gerber zips to `public/gallery/pcb/` and list them in `hardware.gallery`.
- **3D model:** in KiCad, File → Export → VRML/STEP, convert to GLB (for example with Blender), place it in `public/models/`, and load it with Drei's `useGLTF` inside `src/components/three/PCBScene.tsx`.
- **Data-driven:** edit `src/components/three/pcbModel.ts` (components, traces, vias) to match your layout.

## Performance and accessibility

- Three.js scenes are dynamically imported (`ssr: false`), so they aren't in the initial bundle. Each canvas pauses rendering when off-screen.
- `PerformanceMonitor` lowers pixel ratio and turns off shadows on slow devices.
- No WebGL, or a scene crashes: a static SVG or 2D fallback is shown (`CanvasBoundary` + `useWebGL`).
- `prefers-reduced-motion`: the boot intro, smooth scrolling, custom cursor, signal animations and parallax are all turned off. Content renders statically.
- Returning visitors skip the boot intro (stored in `localStorage`). Anyone can skip it with the button or Esc.
- Semantic landmarks, skip link, keyboard-operable controls (PCB inspector list, schematic parts, terminal with history and Tab completion), visible focus rings, `aria-live` regions.
- Lighting uses local Drei `Lightformer`s, so there are no external HDR downloads.

## Honesty notes

- Dashboard, chat, store and pharmacy previews are interactive recreations with **sample data** and are labelled on screen.
- The nginx/cloudflared snippets are labelled as **representative** configurations.
- Technology logos come from [Simple Icons](https://simpleicons.org) (CC0). Trademarks belong to their owners. Technologies without an official icon show initials.
