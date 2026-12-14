# SafeFood — Allergy Scanner

**A privacy-first web application that reads a food product's ingredient label from a photo and warns users when it contains one of their allergens.**

SafeFood (branded in the UI as **AllergyScanner**) is a full-stack-style front-end engineering project built with **Next.js 16, React 19 and TypeScript**. It combines in-browser Optical Character Recognition (OCR) with a multilingual allergen knowledge base and a rule-based risk engine to turn a photograph of a product label into an actionable *Safe / Warning* verdict — without uploading the user's photo to any server.

> **Academic context.** This repository is the implementation artefact of an independent software project. It demonstrates end-to-end product design, modern web engineering, applied OCR, knowledge-base modelling, accessibility-aware UI development and deployment automation.

![SafeFood / AllergyScanner landing page](docs/screenshot.png)

*The production build at a 1440 px desktop viewport: hero, feature overview, three-step explainer, upload form and result panels.*

---

## Table of Contents

- [1. Problem and Motivation](#1-problem-and-motivation)
- [2. What the Application Does](#2-what-the-application-does)
- [3. Feature Overview](#3-feature-overview)
- [4. System Architecture](#4-system-architecture)
- [5. How Allergen Detection Works](#5-how-allergen-detection-works)
- [6. Technology Stack](#6-technology-stack)
- [7. Allergen Knowledge Base](#7-allergen-knowledge-base)
- [8. Privacy and Security Model](#8-privacy-and-security-model)
- [9. Repository Structure](#9-repository-structure)
- [10. Getting Started](#10-getting-started)
- [11. Available Scripts](#11-available-scripts)
- [12. Deployment Guide](#12-deployment-guide)
- [13. Configuration and Environment Variables](#13-configuration-and-environment-variables)
- [14. Troubleshooting](#14-troubleshooting)
- [15. Current Limitations and Roadmap](#15-current-limitations-and-roadmap)
- [16. Learning Outcomes and Engineering Competencies](#16-learning-outcomes-and-engineering-competencies)
- [17. Medical Disclaimer](#17-medical-disclaimer)
- [18. Author](#18-author)

---

## 1. Problem and Motivation

Food allergies affect a significant share of the world's population, and for allergic individuals the ingredient list on a package is the primary safety document. In practice, that list is difficult to use:

- It is printed in **small, low-contrast type** on curved, reflective or multilingual packaging.
- It uses **synonyms and technical names** (e.g. *whey*, *casein*, *albumen*, *lecithin*) rather than the plain word a person recognises.
- It requires the user to **compare two lists under time pressure** — in a shop, often in a second language.
- Existing scanner apps frequently require an account, upload photos to a cloud service, or are not available for the user's language pair.

SafeFood addresses this with a deliberately narrow, privacy-preserving scope: **the photo never leaves the device.** OCR, text normalisation and allergen matching all execute in the browser using WebAssembly. The application is usable without registration, works on a phone, and gives a result in seconds.

The project also explores a realistic engineering trade-off: how far a purely client-side pipeline can be pushed before server-side OCR or a large language model becomes necessary.

---

## 2. What the Application Does

A user completes three steps:

1. **Enters their allergens** as a comma-separated list (for example `peanuts, lactose, gluten`).
2. **Uploads or drags a photo** of the product's ingredient label (PNG/JPG, up to 10 MB).
3. **Presses "Scan Ingredients"** and receives:
   - the **text that was recognised** in the image (for transparency and verification);
   - a **green "Looks Safe!"** result, or a **red "Allergen Detected!"** result;
   - the **exact matched ingredients** highlighted as chips;
   - a **risk level** (`high` / `medium`) derived from whether the match appears in the main ingredient list or only in a "may contain / traces" statement;
   - **links to authoritative allergy references** (FARE, Mayo Clinic, Anaphylaxis UK) so the user can verify the information.

If anything prevents a reliable reading — a damaged image, a file above the 10 MB limit, an unreadable label, an OCR download failure or a timeout — the app shows a clear **"no result was produced"** message and never falls back to a green *Safe* verdict. A **Cancel** button stops the scan at any stage and releases the OCR worker.

The landing page additionally provides a feature overview, a three-step explainer, an accessible upload form with drag-and-drop and keyboard support, staged progress messages with an elapsed timer, and result panels that are announced to screen readers through `aria-live`.

---

## 3. Feature Overview

| Category | Implemented capability |
| --- | --- |
| **Input** | Keyboard- and mouse-accessible file picker, drag-and-drop zone, client-side validation of the required fields |
| **Image processing** | Client-side Canvas API preprocessing: decoding, rescaling to source resolution, +20 % contrast enhancement, JPEG re-encoding before OCR |
| **OCR** | Tesseract.js 7 worker running in the browser with **English + Russian** language models |
| **Text normalisation** | Lower-casing, Unicode-aware punctuation stripping (Latin + Cyrillic), whitespace collapsing |
| **Allergen matching** | Knowledge base of 8 allergen families with **multilingual synonyms** and a **cross-reactivity map** |
| **Risk assessment** | Rule-based heuristic that distinguishes direct ingredients from "traces / may contain" warnings |
| **Result UX** | Staged progress messages with elapsed seconds, extracted-text preview, only the actual verdict card after a scan, matched-ingredient chips, risk badge, source links, `role="alert"` + `aria-live="polite"` |
| **Failure handling** | Fail-safe error cards for damaged images, oversize files, empty OCR output, blocked/missing OCR assets and timeouts (20 s image prep, 60 s OCR initialisation, 90 s recognition). Every failure explicitly states that no scan result was produced |
| **Cancellation** | Cancel button aborts image decoding or OCR, terminates the worker, clears partial state and reports the scan as cancelled |
| **Input validation** | Real 10 MB limit, empty-file check, image MIME-type check, and image decoding validation with an on-screen explanation |
| **Responsive design** | Mobile-first layout, sticky header, collapsible mobile navigation, works on small screens |
| **Privacy** | No backend, no database, no analytics, no cookies, no account; all computation is local |
| **SEO / Metadata** | Next.js Metadata API (title + description), semantic HTML landmarks, favicon |
| **Quality tooling** | TypeScript `strict` mode, ESLint 9 flat config with `eslint-config-next` (Core Web Vitals + TypeScript rules) |

### Implemented scope vs. design prototype

| Area | Status |
| --- | --- |
| Next.js application (`app/`) | **Implemented and buildable** — this is the deliverable application |
| Allergen matching engine | **Implemented** (client-side, deterministic, auditable) |
| OCR pipeline | **Implemented** (Tesseract.js, `eng` + `rus`) |
| Fail-safe errors, timeouts and scan cancellation | **Implemented** — failures never produce a "Safe" verdict |
| Vue 3 / Nuxt-style component set (`planner/frontend/`) | **Design prototype only** — kept as an early UI exploration; not part of the production build (see note in [Repository Structure](#9-repository-structure)) |

---

## 4. System Architecture

SafeFood is intentionally a **single-route, zero-backend application**. The Next.js App Router serves one page; every safety-critical operation runs in the browser.

```mermaid
flowchart LR
    A["User<br/>allergen list + label photo"] --> B["Next.js 16<br/>App Router UI"]
    B --> C["Canvas API<br/>preprocessImage()"]
    C --> D["Tesseract.js 7<br/>WASM OCR worker<br/>eng + rus"]
    D --> E["normaliseText()<br/>lowercase, strip symbols"]
    E --> F["Allergen Knowledge Base<br/>synonyms + cross-reactivity"]
    F --> G["Rule-based matcher<br/>substring matching"]
    G --> H{"Match found?"}
    H -- "yes" --> I["Warning result<br/>ingredients + risk level"]
    H -- "no" --> J["Safe result"]
    I --> K["Result UI<br/>ARIA live regions"]
    J --> K
    K --> L["Authoritative sources<br/>FARE / Mayo / Anaphylaxis UK"]
```

**Key architectural decisions**

| Decision | Rationale |
| --- | --- |
| **All processing client-side** | Photos of users' shopping and health data are sensitive; keeping OCR local guarantees privacy by design and removes server cost |
| **Tesseract.js instead of a cloud OCR API** | No API keys, no per-request cost, no vendor lock-in, works offline after the language data is cached |
| **Next.js App Router with a client component** | Fast static delivery of the marketing/landing shell, with full interactivity isolated in `UploadDemo` |
| **Deterministic knowledge-base matching instead of an LLM** | Auditable, reproducible, explainable results — essential for a safety-adjacent tool; no hallucinated verdicts and no inference cost |
| **Single-file page component with local icon components** | Deliberate MVP choice to keep the prototype readable; extraction into modules is on the roadmap |

**Request flow.** There is no network request carrying user data. The only outbound traffic is the one-time download of Tesseract.js worker, WebAssembly core and `eng`/`rus` language data (served from a CDN by default, cacheable and self-hostable).

**Fail-safe by default.** The scan is a guarded pipeline with deadlines and a cancellation signal. A damaged image, empty OCR output, missing OCR assets, a stalled download or a user cancellation produces an explicit status message and **no verdict**. Only a successfully recognised, non-empty label can produce *Safe* or *Warning*, so an infrastructure failure can never be mistaken for a safety check.

---

## 5. How Allergen Detection Works

The pipeline is implemented in `app/page.tsx` in the `UploadDemo` component.

### Step 1 — Image preprocessing (`preprocessImage`)

The uploaded `File` is read with `FileReader`, drawn to an off-screen `<canvas>` at its native resolution, and every pixel is contrast-adjusted:

```ts
const contrast = 1.2;
const intercept = 128 * (1 - contrast);
data[i] = data[i] * contrast + intercept; // applied to R, G and B
```

The canvas is then exported as a JPEG data URL (`quality = 0.9`) and passed to the OCR worker. This slightly improves character segmentation on low-contrast packaging photographs. Image loading is guarded by `img.onerror` and a 20-second deadline, so a corrupted or unusually large file produces an explicit error instead of hanging.

### Step 2 — OCR

```ts
const worker = await withTimeout(createWorker(['eng', 'rus']), 60_000, 'OCR_INIT_TIMEOUT');
const { data: { text } } = await withTimeout(
  worker.recognize(processedImage),
  90_000,
  'OCR_TIMEOUT',
);
```

Tesseract.js compiles Tesseract (the same engine used in many desktop OCR tools) to WebAssembly and runs it in a Web Worker, so the UI thread stays responsive. The worker is created per scan and terminated in a `finally` block, on timeout, or immediately when the user presses **Cancel**. An `AbortController` stops image decoding, and a run identifier prevents a cancelled or timed-out scan from writing a late result into the UI.

The UI communicates the stage (*Preparing image → Loading OCR engine → Reading text → Checking allergens*) and elapsed time, so a slow first download does not look like a frozen page.

### Step 3 — Normalisation (`standardizeText`)

```ts
text.toLowerCase()
    .replace(/[^\w\sа-яё]/gi, ' ') // keep Latin/Cyrillic letters, digits, underscore
    .replace(/\s+/g, ' ')
    .trim();
```

This removes punctuation introduced by OCR (commas, brackets, colons) and normalises spacing, so that `Milk (powder), 2%` becomes `milk powder 2`.

### Step 4 — Query expansion

The user's comma-separated input is split and cleaned, then expanded in two directions:

1. **Synonyms / technical names** from `ALLERGEN_REGISTRY` (e.g. `milk → whey, casein, cream, butter, молоко, лактоза, сыворотка …`).
2. **Cross-reactive allergens** from `CROSS_ALLERGY_MAP` (e.g. `peanut → soy, peas, lentils, beans`; `latex → banana, avocado, kiwi`).

All targets are collected in a `Set` to remove duplicates. This is what allows a user to type the plain word *milk* and still be warned about *casein*.

### Step 5 — Matching

```ts
Array.from(expandedTargetList).forEach(target => {
  if (standardIngredients.includes(target)) matched.push(target);
});
```

Matching is substring-based over the normalised text, which tolerates OCR artefacts inside longer words (e.g. `soy lecithin` containing `lecithin`).

### Step 6 — Risk classification

If the matched ingredient occurs **after** a trace keyword — `traces`, `may contain`, `следы`, `может содержать` — the result is downgraded to `medium` risk. Otherwise it is `high`, meaning the ingredient appears in the declared ingredient list itself.

### Step 7 — Rendering

The result is stored in React state and both result cards react to it. The inactive card is visually dimmed, the active card receives a ring, `role="alert"` and `aria-live="polite"` announce the outcome to assistive technology, and matched ingredients are rendered as individual chips. References to FARE, Mayo Clinic and Anaphylaxis UK are always linked in the active card.

> **Design note:** the engine is deliberately *explainable*. Every verdict can be traced to a concrete term found in the recognised text, which is the correct default for any tool adjacent to health decisions.

---

## 6. Technology Stack

### Core application

| Layer | Technology | Version | Role in the project |
| --- | --- | --- | --- |
| Framework | **Next.js** | `16.1.6` | App Router, file-based routing, production build, font optimisation, metadata API |
| UI library | **React** | `19.2.3` | Component model, state management (`useState`), refs (`useRef`), event handling |
| Language | **TypeScript** | `^5` | End-to-end type safety; `strict: true`; typed records, discriminated result unions, typed events |
| Styling | **Tailwind CSS** | `^4` | Utility-first responsive styling via the `@tailwindcss/postcss` plugin and CSS-first `@import "tailwindcss"` configuration |
| Typography | **next/font (Geist, Geist Mono)** | bundled with Next.js | Self-hosted, layout-shift-free font loading |
| OCR | **Tesseract.js** | `^7.0.0` | WebAssembly OCR engine, `eng` + `rus` trained data, Web Worker execution |
| Image pipeline | **HTML5 Canvas 2D API** | browser-native | Decoding, contrast enhancement, re-encoding before OCR |
| Icons | Inline SVG components | — | Accessible, dependency-free icon set (`aria-hidden` on decorative icons); `lucide-react` is also available as a dependency |
| Build tool | **Turbopack** (Next.js default in v16) | bundled | Development bundling and production compilation |
| Linting | **ESLint 9** + `eslint-config-next` | `^9` / `16.1.6` | Flat config, Core Web Vitals and TypeScript rules |
| Package manager | **npm** (lockfile committed) | — | Reproducible installs via `package-lock.json` |
| Runtime (server) | **Node.js** | 20.9+ (22 LTS recommended) | Required by Next.js 16 to build and serve |

### Deployment / DevOps

| Concern | Technology |
| --- | --- |
| Version control | Git + GitHub (`github.com/sulamifl/safefood`) |
| Primary hosting target | Vercel (zero-config Next.js platform) |
| Alternative hosting | Docker (`node:22-alpine` multi-stage image), any VPS with Node.js + PM2 + Nginx, or Netlify |
| Process supervision (VPS) | PM2 |
| TLS termination (VPS) | Nginx reverse proxy + Let's Encrypt / Certbot |

### Prototype layer (`planner/`)

| Technology | Role |
| --- | --- |
| **Vue 3** Single-File Components (`<script setup lang="ts">`) | Early UI prototype with `ref`, `computed`, `defineProps`, `defineEmits` |
| **Nuxt-style conventions** (`app.vue`, `useHead`, auto-imported components) | Shows the intended component decomposition of the final UI |
| **Tailwind CSS 4** (`@source`, `@theme`, `@layer`) | Design tokens (`--color-brand-primary`) and shared component classes |

This folder documents the design process (component boundaries, form states, result states, accessibility attributes) and is **not compiled** by the root project.

---

## 7. Allergen Knowledge Base

`ALLERGEN_REGISTRY` maps a user-facing allergen key to technical names and synonyms in **English and Russian**:

| Allergen key | Examples of recognised terms |
| --- | --- |
| `milk` | milk, lactose, whey, casein, cream, butter, молоко, лактоза, сыворотка, казеин, сливки, масло |
| `lactose` | milk, whey, casein, cream, лактоза, молоко, сыворотка |
| `peanut` | arachis, groundnut, арахис, земляной орех |
| `gluten` | wheat, barley, rye, пшеница, ячмень, рожь, клейковина |
| `soy` | soya, lecithin, соя, лецитин |
| `egg` | albumen, yolk, яйцо, белок, желток |
| `fish` | fish, рыба |
| `nuts` | almond, hazelnut, walnut, cashew, pecan, pistachio, миндаль, фундук, грецкий орех, кешью, пекан, фисташка |

`CROSS_ALLERGY_MAP` models known cross-reactivity patterns:

| Primary allergen | Cross-reactive candidates |
| --- | --- |
| `peanut` | soy, peas, lentils, beans, legumes, соя, горох, чечевица, фасоль, бобовые |
| `milk` | beef, говядина |
| `latex` | banana, avocado, kiwi, chestnut, банан, авокадо, киви, каштан |

The knowledge base is a plain TypeScript record, so it can be extended by a domain specialist (or replaced by a curated database / API) without touching the matching logic.

---

## 8. Privacy and Security Model

| Property | How it is achieved |
| --- | --- |
| **No image upload** | OCR runs in the user's browser (WebAssembly in a Web Worker); images are never sent to a server |
| **No account, no tracking** | The app has no authentication, no cookies, no analytics scripts and no database |
| **No secrets in the client** | The project requires no API keys or environment variables; there is nothing to leak |
| **Reduced attack surface** | No API routes, no server-side request handling, no user-generated content stored |
| **Safe rendering** | React escapes all recognised text; OCR output is rendered as text, never as HTML |
| **Local file handling** | `FileReader` + Canvas only; object URLs and workers are terminated/released after use |
| **Explicit medical framing** | The footer and result cards state that the tool does not replace professional medical advice |

Deployment hardening for production on a VPS: HTTPS only, HSTS, `Content-Security-Policy` allowing only the OCR CDN (or self-hosted assets), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.

---

## 9. Repository Structure

```text
safefood/
├── app/                        # Next.js App Router (production application)
│   ├── layout.tsx              # Root layout: metadata, Geist fonts via next/font
│   ├── page.tsx                # The whole SafeFood UI + OCR + matching engine
│   ├── globals.css             # Tailwind CSS 4 entry + base typography
│   └── favicon.ico
├── planner/                    # Design prototype (Vue 3 SFCs, not built)
│   └── frontend/app/
│       ├── app.vue             # Prototype shell + useHead metadata
│       ├── assets/css/main.css # Tailwind 4 theme tokens and component layers
│       └── components/
│           ├── AppHeader.vue
│           ├── AppFooter.vue
│           ├── HeroSection.vue  # Simulated OCR + naive matching (design only)
│           ├── UploadArea.vue
│           └── ResultBox.vue
├── public/                     # Static assets
├── docs/                       # README screenshot and a generated sample label
│   ├── screenshot.png          # Production UI capture used in this README
│   └── sample-label.png        # Synthetic English label for manual OCR testing
├── Dockerfile                  # Production container image
├── .dockerignore
├── next.config.ts              # Next.js configuration
├── postcss.config.mjs          # Tailwind CSS 4 PostCSS plugin
├── eslint.config.mjs           # ESLint 9 flat config
├── tsconfig.json               # TypeScript configuration (strict, path alias @/*)
├── package.json / package-lock.json
└── README.md
```

### `app/page.tsx` in detail

| Section | Responsibility |
| --- | --- |
| Icon components | Small, dependency-free SVG icons with `aria-hidden` |
| `Navbar` | Sticky header, desktop links, mobile drawer with `aria-expanded` |
| `Hero` | Value proposition and trust bar |
| `Features`, `HowItWorks` | Static content sections driven by typed constant arrays |
| `preprocessImage`, `standardizeText` | Image and text preprocessing utilities |
| `ALLERGEN_REGISTRY`, `CROSS_ALLERGY_MAP`, `DATA_SOURCES` | Knowledge base and reference sources |
| `UploadDemo` | Form state, file validation, guarded OCR lifecycle (deadlines, cancellation, worker cleanup), matching, risk classification, fail-safe notices and result rendering |
| `Footer` | Branding, medical disclaimer, dynamic copyright year |

---

## 10. Getting Started

### Prerequisites

- **Node.js 20.9 or newer** (Node.js 22 LTS recommended) and npm 10+
- A modern browser (Chrome, Edge, Firefox or Safari) with WebAssembly and Web Worker support
- Internet access on first scan (Tesseract.js downloads its worker, WASM core and language data)

### Installation

```bash
git clone https://github.com/sulamifl/safefood.git
cd safefood
npm install
```

### Run in development

```bash
npm run dev
```

Open <http://localhost:3000>. The page hot-reloads on edits.

### Production build locally

```bash
npm run build
npm run start
```

The production server listens on <http://localhost:3000>.

### Try it

1. Enter your allergens, e.g. `peanuts, lactose, gluten`.
2. Upload a clear, well-lit photo of an ingredient label in **English or Russian**.
3. Press **Scan Ingredients** and review the recognised text and the verdict.

A synthetic test label is included at [`docs/sample-label.png`](docs/sample-label.png): it declares `wheat flour`, `milk powder`, `soy lecithin` and a `may contain traces of peanuts and nuts` statement, so the allergens `peanuts, milk, gluten` should yield a warning with a `medium` risk level.

> The first scan is slower (typically 5–20 s on a laptop, longer on a low-end phone) because the OCR language data must be downloaded and compiled. Later scans reuse the browser cache.

---

## 11. Available Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `dev` | `next dev` | Development server with hot reload |
| `build` | `next build` | Optimised production build |
| `start` | `next start` | Serve the production build |
| `lint` | `eslint` | Static analysis with Next.js Core Web Vitals + TypeScript rules |

---

## 12. Deployment Guide

The application is a static-friendly Next.js front end with **no server-side secrets, database or API routes**, so any of the options below will work. Vercel is the fastest path; Docker is the most portable.

### Option A — Vercel (recommended)

1. Push the repository to GitHub (already hosted at `sulamifl/safefood`).
2. Sign in at <https://vercel.com> and choose **Add New → Project**.
3. Import the `sulamifl/safefood` repository.
4. Vercel auto-detects **Next.js**:
   - Framework preset: `Next.js`
   - Build command: `npm run build` (default)
   - Output directory: `.next` (default)
   - Install command: `npm install` (default)
   - Root directory: `./`
5. Add **no environment variables** — none are required.
6. Press **Deploy**. Every subsequent push to `main` triggers an automatic production deployment; pull requests receive preview URLs.
7. Optional: add a custom domain under **Project → Settings → Domains** and enable HTTPS (automatic).

CLI alternative:

```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
```

### Option B — Docker (portable, works on any VPS or cloud container service)

A production `Dockerfile` and `.dockerignore` are included.

```bash
# Build the image
docker build -t safefood:latest .

# Run the container
docker run -d --name safefood -p 3000:3000 --restart unless-stopped safefood:latest

# Verify
curl -I http://localhost:3000
docker logs -f safefood
```

The container:

- uses a multi-stage build (`deps → builder → runner`) to keep the runtime image small;
- installs only production dependencies in the final stage;
- runs as a **non-root user**;
- exposes port `3000` and binds Next.js to `0.0.0.0`.

Deploy the same image to any container registry / platform (Docker Hub, GitHub Container Registry, Alibaba Cloud ACR, Tencent Cloud TCR, AWS ECS, Google Cloud Run, Azure Container Apps, Kubernetes).

### Option C — VPS with Node.js, PM2 and Nginx

Tested pattern for a plain Linux server (Ubuntu/Debian, Alibaba Cloud ECS, Tencent Cloud CVM, etc.):

```bash
# 1. Install Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx

# 2. Get the code and build
sudo mkdir -p /var/www && cd /var/www
sudo git clone https://github.com/sulamifl/safefood.git
cd safefood
npm ci
npm run build

# 3. Run with PM2 (auto-restart on reboot)
sudo npm i -g pm2
pm2 start "npm run start" --name safefood
pm2 save
pm2 startup        # then run the command PM2 prints

# 4. Reverse proxy
sudo nano /etc/nginx/sites-available/safefood
```

Nginx server block:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass         http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection "upgrade";
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/safefood /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# 5. HTTPS
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

To update a running deployment:

```bash
cd /var/www/safefood
git pull
npm ci
npm run build
pm2 restart safefood
```

### Option D — Netlify

1. **Add new site → Import an existing project** and pick the repository.
2. Netlify detects Next.js automatically (install the **Next.js Runtime** plugin if prompted).
3. Build command `npm run build`, publish directory `.next`.
4. Deploy. No environment variables are needed.

### Post-deployment checklist

- [ ] The landing page renders on mobile and desktop; the mobile menu opens and closes.
- [ ] A scan completes in the browser and shows recognised text plus a verdict.
- [ ] Uploading a corrupted file shows an error card and **no** "Looks Safe!" verdict.
- [ ] Pressing **Cancel** during a scan stops it, restores the Scan button and produces no verdict.
- [ ] With the OCR CDN blocked, the page shows a clear OCR-load error after the timeout instead of a safe result.
- [ ] The OCR assets (Tesseract worker/WASM and `eng`/`rus` trained data) are reachable from the user's region. If a CDN is blocked or slow, self-host them with Tesseract.js `workerPath`, `corePath` and `langPath` options — this is strongly recommended for deployments in mainland China.
- [ ] HTTPS is enabled (required for future camera access and good practice for health-adjacent tools).
- [ ] Response headers include a Content-Security-Policy that allows the OCR asset origin.
- [ ] You have confirmed the medical disclaimer is visible in the footer.

### Scaling notes

Because every scan happens on the user's device, the server only serves static assets. A single small VPS or a free Vercel plan comfortably handles a demo, and scaling is a matter of CDN capacity rather than compute. OCR cost grows with the user's device, not with your bill.

---

## 13. Configuration and Environment Variables

**None required.** The project has no `.env` file, no API keys and no server configuration. Optional runtime tuning:

| Option | Where | Default | Effect |
| --- | --- | --- | --- |
| OCR languages | `app/page.tsx` → `createWorker(['eng', 'rus'])` | English + Russian | Add `'chi_sim'` / `'chi_tra'` for Chinese labels (downloads additional trained data) |
| Allergen synonyms | `ALLERGEN_REGISTRY` | 8 families | Extend with new terms or languages |
| Cross-reactivity rules | `CROSS_ALLERGY_MAP` | 3 mappings | Add clinically reviewed mappings |
| Contrast factor | `preprocessImage` (`contrast = 1.2`) | +20 % | Tune for different lighting conditions |
| Scan timeouts | `IMAGE_PREP_TIMEOUT_MS`, `OCR_INIT_TIMEOUT_MS`, `OCR_RECOGNIZE_TIMEOUT_MS` | 20 s / 60 s / 90 s | Increase for slow devices or strict networks; the UI reports a clear error when a limit is reached |
| Reference sources | `DATA_SOURCES` | FARE, Mayo Clinic, Anaphylaxis UK | Point to local-language authorities |

---

## 14. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| "Processing your image…" seems stuck | The first OCR download is slow, or the CDN is unreachable | Wait for the staged status; after the timeout the page shows an explicit error. Check the network tab, disable aggressive ad-blockers, or self-host the assets |
| "We could not open this image" | The file is damaged or is not a decodable image | Choose another JPG, PNG or WebP photo. No verdict is shown for an unreadable file |
| "This image is too large" | The file exceeds the enforced 10 MB limit | Resize or re-export the photo, then upload again |
| "No readable text found" | OCR ran but detected too little text to analyse | Move closer, avoid glare, crop to the ingredient block and try again. No verdict is shown |
| "Scan cancelled" | The user pressed Cancel or navigated away from the scan | Expected behaviour; start a new scan when ready |
| First scan very slow | Language data (~several MB) is downloaded and compiled once | Expected; subsequent scans use the browser cache |
| Poor recognition | Blurry, angled, reflective or very small label text | Use a straight, well-lit, high-resolution photo; crop to the ingredient block; increase the contrast factor |
| Cyrillic or Latin text misread | OCR confusion between similar glyphs | Preprocessing already helps; a server-side OCR or vision model is on the roadmap |
| Result says safe but an allergen is present | The matching layer only knows the terms in its knowledge base, and OCR may miss text | Treat the result as decision support, always read the label, and extend the knowledge base |
| Chinese labels are not recognised | Only `eng` and `rus` trained data is loaded | Add `chi_sim`/`chi_tra` to `createWorker` and self-host the language files |
| 404 on assets behind a sub-path | Next.js is served from a sub-directory | Set `basePath` in `next.config.ts` and rebuild |
| ESLint fails on a fresh clone | Dependencies not installed | Run `npm ci` before `npm run lint` |

---

## 15. Current Limitations and Roadmap

SafeFood is an academic MVP. Its limitations are documented openly because they define the next engineering steps.

**Limitations**

1. **English and Russian OCR only** — Chinese, Japanese, Korean, Arabic and other scripts are not loaded yet.
2. **Deterministic substring matching** — no lemmatisation, stemming, fuzzy matching or word-boundary logic; compound words and OCR typos can produce false negatives.
3. **Small curated knowledge base** — 8 allergen families, not the full regulatory list of allergens in every jurisdiction (e.g. the EU-14, US FALCPA, China's GB 7718).
4. **No barcode lookup** — the product must be photographed; packaged goods with an EAN/UPC could be resolved via Open Food Facts.
5. **No persisted user profile** — allergens must be re-entered on each visit (a deliberate privacy trade-off).
6. **No automated test suite yet** — failure paths and the matcher are verified manually.
7. **Fixed timeouts** — 20 s for image preparation, 60 s for OCR initialisation and 90 s for recognition. Very slow devices or restrictive networks may need a retry, and the values are not user-configurable yet.
8. **Prototype folder is not wired into the build** — `planner/` is a design artefact.

**Roadmap**

- [ ] Make OCR timeouts configurable and add a one-click retry inside the error card.
- [ ] Add automated tests for the fail-safe paths (corrupt image, oversize file, empty OCR, timeout, cancellation).
- [ ] Move OCR to a server action / background service (or add a vision-language model) for difficult photos.
- [ ] Barcode scanning + Open Food Facts integration as a faster, more reliable path.
- [ ] Local persistence of the allergen profile (`localStorage`, opt-in) and shareable profiles.
- [ ] Chinese (`chi_sim`) OCR and a Chinese-language UI, with the GB 7718 allergen list.
- [ ] Fuzzy/lemmatised matching with per-term confidence and highlighted text regions on the image.
- [ ] Unit tests (Vitest) for `standardizeText` and the matcher, plus Playwright end-to-end tests.
- [ ] Self-hosted Tesseract assets and a strict Content-Security-Policy.
- [ ] PWA support (installable, offline shell), camera capture, and a full WCAG 2.1 AA audit.
- [ ] Component extraction from `page.tsx` and Storybook documentation.

---

## 16. Learning Outcomes and Engineering Competencies

This project demonstrates the following competencies, each traceable to code in the repository:

| Competency | Evidence in the repository |
| --- | --- |
| **Modern front-end engineering** | Next.js 16 App Router, React 19 hooks, TypeScript strict mode, Tailwind CSS 4 |
| **Applied browser APIs** | FileReader, Canvas 2D pixel manipulation, Web Workers, WebAssembly, drag-and-drop events |
| **Applied OCR / lightweight ML** | Tesseract.js worker lifecycle, language packs, confidence-affecting preprocessing |
| **Knowledge representation** | Typed dictionaries, synonym expansion, cross-reactivity rules, risk heuristics |
| **Product thinking** | Narrow scope, no-account onboarding, transparent extracted text, linked authoritative sources |
| **Accessibility (a11y)** | Landmarks, labelled inputs, keyboard-operable drop zone, visible focus rings, `aria-live`, `role="alert"` |
| **Privacy-by-design** | Zero-upload architecture, no tracking, no secrets, minimal data collection |
| **Fail-safe design** | Explicit error states, deadlines, abort signals, worker cleanup and no verdict on failure — health-adjacent UX that never guesses |
| **Software quality** | ESLint 9 flat config, strict TypeScript, typed result unions, dependency lockfile |
| **Design iteration** | Vue 3 prototype in `planner/` documenting the evolution of the component structure |
| **Deployment engineering** | Vercel-ready project, multi-stage Dockerfile, documented PM2/Nginx/HTTPS production setup |

---

## 17. Medical Disclaimer

SafeFood is a **decision-support prototype**, not a medical device. It can miss allergens because of OCR errors, incomplete synonym lists, unusual ingredient names or poor photographs, and its risk levels are heuristic. **Always read the product's original label and consult a qualified medical professional about your allergies.** In case of a severe allergic reaction, seek emergency medical help immediately.

---

## 18. Author

**Sulamifl** — project design, implementation and documentation.

- GitHub: [@sulamifl](https://github.com/sulamifl)
- Repository: [github.com/sulamifl/safefood](https://github.com/sulamifl/safefood)

If you use this project for research or study, please reference the repository above.
