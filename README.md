# SafeFood — Allergy Scanner

**A privacy-first web application that reads a food product's ingredient label from a photo and compares it with a personal allergen profile — without uploading the photo.**

SafeFood (branded in the UI as **AllergyScanner**) is a front-end engineering project built with **Next.js 16, React 19 and TypeScript**. It combines in-browser Optical Character Recognition (OCR) with a multilingual allergen knowledge base and a deliberately cautious rule engine. A scan ends as an **allergen match**, **no match in the recognised text**, or a **manual check request** — never as a guarantee that a product is safe to eat.

> **Academic context.** This repository is the implementation artefact of an independent software project. It demonstrates end-to-end product design, modern web engineering, applied OCR, knowledge-base modelling, accessibility-aware UI development and deployment automation.

![SafeFood / AllergyScanner landing page](docs/screenshot.png)

*The production build at a 1440 px desktop viewport: marketing shell, built-in camera entry point, allergen profile, full OCR text review and local scan history.*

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

A user completes four steps:

1. **Enters their allergens** as a comma-separated list (for example `peanuts, milk, gluten`). The list is saved in this browser and restored on the next visit.
2. **Adds a label photo** by file picker, drag-and-drop, or the built-in camera (with camera switching on mobile).
3. **Presses "Scan Ingredients"** and can review the **full recognised text**, scroll through it, expand it, or copy it. OCR output is no longer truncated to a short preview.
4. **Receives one explicit outcome**:
   - **Allergen found** — a matching ingredient is declared in the ingredient list (`high` risk), or only in a “may contain / traces” statement (`medium` risk);
   - **Possible cross-reaction** — a related food was found (`low` risk, marked “possible”), such as beef for a milk allergy;
   - **No match found in the text we read** — no listed allergen appeared in the recognised text, with an explicit reminder that this is **not** a guarantee of safety;
   - **Manual check needed** — the ingredient heading was missing or an allergen term could not be expanded, so the app refuses to show either a green or red verdict;
   - **Explicit error** — a damaged image, oversize file, empty OCR output, blocked OCR assets, timeout, or cancellation. The message states that **no scan result was produced**.

Every completed scan is added to a **local scan history** (up to 25 entries) with its verdict, risk level, matched terms, and recognised text. History entries can be inspected or deleted individually, or cleared entirely.

---

## 3. Feature Overview

| Category | Implemented capability |
| --- | --- |
| **Input** | Keyboard- and mouse-accessible file picker, drag-and-drop zone, **built-in camera** (`getUserMedia`) with capture and front/rear switching, client-side validation of the required fields |
| **Image processing** | Client-side Canvas API preprocessing: decoding, rescaling to source resolution, +20 % contrast enhancement, JPEG re-encoding before OCR |
| **OCR** | Tesseract.js 7 worker running in the browser with **English + Russian** language models |
| **Text normalisation** | Lower-casing, Unicode-aware tokenisation (Latin + Cyrillic), `ё → е` folding, English plural handling and lightweight Russian stemming |
| **Allergen matching** | 18 allergen families with **multilingual synonyms and derived ingredients**, token-level phrase matching, fuzzy resolution of user spellings, cross-reactivity rules, and a literal fallback for terms outside the dictionary |
| **Safety logic** | Distinguishes ingredient-list matches from “may contain / traces” statements, excludes plant-milk and other non-dairy false positives, understands “free from” / “без” negations, and returns `insufficient` instead of “safe” when the heading is missing or a term cannot be expanded |
| **Result UX** | Warning / no-match / manual-review cards with match chips, risk badge, interpretation details, negated mentions, source links, `role="alert"` + `aria-live` |
| **OCR review** | Exact recognised text with character count, scrollable preview, expand/collapse, and copy-to-clipboard |
| **Persistence** | Allergen profile and scan history stored in namespaced `localStorage` (optional, browser-only); corrupt or unavailable storage is handled safely |
| **History** | Up to 25 recent scans with verdict/risk badges, match chips, expandable recognised text, per-entry delete and clear-all |
| **Camera** | Live preview, capture to JPEG `File`, camera switching, explicit secure-context/permission/busy-camera messages and a fallback to upload |
| **Failure handling** | Fail-safe error cards for damaged images, oversize files, empty OCR output, blocked/missing OCR assets and timeouts (20 s image prep, 60 s OCR initialisation, 90 s recognition). Every failure explicitly states that no scan result was produced |
| **Cancellation** | Cancel button aborts image decoding or OCR, terminates the worker, clears partial state and reports the scan as cancelled |
| **Input validation** | Real 10 MB limit, empty-file check, image MIME-type check, and image decoding validation with an on-screen explanation |
| **Responsive design** | Mobile-first layout, sticky header, collapsible mobile navigation, works on small screens |
| **Privacy** | No backend, no database, no analytics, no cookies, no account; all computation and storage stay in the browser |
| **Automated tests** | 65 `node:test` cases covering the engine (plurals, synonyms, negations, cross-reactions, false positives, fail-safe statuses) and the storage layer (corruption, quota/caps, unavailable storage) |
| **SEO / Metadata** | Next.js Metadata API (title + description), semantic HTML landmarks, favicon |
| **Quality tooling** | TypeScript `strict` mode, ESLint 9 flat config with `eslint-config-next` (Core Web Vitals + TypeScript rules) |

### Implemented scope vs. design prototype

| Area | Status |
| --- | --- |
| Next.js application (`app/`) | **Implemented and buildable** — this is the deliverable application |
| Allergen matching engine (`app/lib/allergen-engine.ts`) | **Implemented** (client-side, deterministic, auditable) |
| Local profile and history (`app/lib/scan-storage.ts`) | **Implemented** (namespaced `localStorage`, corruption-safe) |
| Built-in camera (`app/components/camera-capture-modal.tsx`) | **Implemented** (secure-context and permission errors handled) |
| OCR pipeline | **Implemented** (Tesseract.js, `eng` + `rus`) |
| Fail-safe errors, timeouts and scan cancellation | **Implemented** — failures never produce a “Safe” verdict |
| Automated tests (`tests/`) | **Implemented** — 65 `node:test` cases for the engine and storage |
| Vue 3 / Nuxt-style component set (`planner/frontend/`) | **Design prototype only** — kept as an early UI exploration; not part of the production build (see note in [Repository Structure](#9-repository-structure)) |

---

## 4. System Architecture

SafeFood is intentionally a **single-route, zero-backend application**. The Next.js App Router serves one page; every safety-critical operation runs in the browser.

```mermaid
flowchart LR
    A["User<br/>allergen list + label photo"] --> B["Next.js 16<br/>App Router UI"]
    B --> C["Canvas API<br/>preprocessImage()"]
    C --> D["Tesseract.js 7<br/>WASM OCR worker<br/>eng + rus"]
    D --> E["allergen-engine.ts<br/>tokenise + normalise"]
    E --> F["Resolve allergens<br/>synonyms, plurals, fuzzy, literal"]
    F --> G["Match label segments<br/>ingredients / traces / cross-reactions"]
    G --> H{"Status"}
    H -- "match" --> I["Warning card<br/>risk + match chips"]
    H -- "no-match" --> J["No match + safety caveat"]
    H -- "insufficient" --> K["Manual check<br/>no verdict"]
    I --> L["Result UI<br/>ARIA live regions"]
    J --> L
    K --> L
    L --> M["localStorage<br/>profile + 25 recent scans"]
    L --> N["Authoritative sources<br/>FARE / Mayo / Anaphylaxis UK"]
```

**Key architectural decisions**

| Decision | Rationale |
| --- | --- |
| **All processing client-side** | Photos of users' shopping and health data are sensitive; keeping OCR local guarantees privacy by design and removes server cost |
| **Tesseract.js instead of a cloud OCR API** | No API keys, no per-request cost, no vendor lock-in, works offline after the language data is cached |
| **Next.js App Router with a client component** | Fast static delivery of the marketing/landing shell, with full interactivity isolated in `UploadDemo` |
| **Deterministic knowledge-base matching instead of an LLM** | Auditable, reproducible, explainable results — essential for a safety-adjacent tool; no hallucinated verdicts and no inference cost |
| **Separate pure engine module** | Matching rules can be unit-tested without React or a browser, and changed without touching the UI |
| **Cautious three-state outcome** | `match`, `no-match`, and `insufficient` make the difference between “found”, “not found in what we read”, and “we cannot tell” explicit in both code and UI |
| **Local-only persistence** | The allergen profile and history are conveniences that never leave the browser; storage failures degrade gracefully rather than blocking a scan |

**Request flow.** There is no network request carrying user data. The only outbound traffic is the one-time download of Tesseract.js worker, WebAssembly core and `eng`/`rus` language data (served from a CDN by default, cacheable and self-hostable).

**Fail-safe by default.** The scan is a guarded pipeline with deadlines and a cancellation signal. A damaged image, empty OCR output, missing OCR assets, a stalled download or a user cancellation produces an explicit status message and **no verdict**. Only a successfully recognised, non-empty label with a real ingredient heading can produce a “no match” result, and that result is still labelled as limited to the text that was read. An infrastructure failure can never be mistaken for a safety check.

---

## 5. How Allergen Detection Works

The pipeline is split between `app/page.tsx` (image and OCR lifecycle) and `app/lib/allergen-engine.ts` (pure, testable matching logic).

### Step 1 — Image preprocessing (`preprocessImage`)

The uploaded `File` is read with `FileReader`, drawn to an off-screen `<canvas>` at its native resolution, and every pixel is contrast-adjusted:

```ts
const contrast = 1.2;
const intercept = 128 * (1 - contrast);
data[i] = data[i] * contrast + intercept; // applied to R, G and B
```

The canvas is then exported as a JPEG data URL (`quality = 0.9`) and passed to the OCR worker. This slightly improves character segmentation on low-contrast packaging photographs. Image loading is guarded by `img.onerror` and a 20-second deadline, so a corrupted or unusually large file produces an explicit error instead of hanging.

### Step 2 — OCR and cancellation

```ts
const worker = await withTimeout(createWorker(['eng', 'rus']), 60_000, 'OCR_INIT_TIMEOUT');
const { data: { text } } = await withTimeout(
  worker.recognize(processedImage),
  90_000,
  'OCR_TIMEOUT',
);
```

Tesseract.js compiles Tesseract (the same engine used in many desktop OCR tools) to WebAssembly and runs it in a Web Worker, so the UI thread stays responsive. The worker is created per scan and terminated in a `finally` block, on timeout, or immediately when the user presses **Cancel**. An `AbortController` stops image decoding, and a run identifier prevents a cancelled or timed-out scan from writing a late result into the UI.

The UI communicates the stage (*Preparing image → Loading OCR engine → Reading text → Checking allergens*) and elapsed time, so a slow first download does not look like a frozen page. Text with fewer than three letters is treated as **“No readable text found”** and never reaches the matcher.

### Step 3 — Tokenisation and normalisation (`normalizeWord`, `tokenize`)

The engine does not use raw substring matching. It splits text into Latin/Cyrillic word tokens and compares normalised tokens:

- **English**: lower-casing, apostrophe removal, regular plural handling (`peanuts → peanut`, `berries → berry`, `tomatoes → tomato`).
- **Russian**: lower-casing, `ё → е` folding, and a small set of inflectional endings (`молока`, `молоко`, `молочные` reduce to a shared stem).
- **Token comparison** allows a one-character prefix difference for words of four or more letters, so `egg`/`eggs` and `nut`/`nuts` match while `nut` does **not** match `nutrition`.

This is why the matcher recognises ingredient plurals and inflected forms without matching arbitrary substrings.

### Step 4 — Allergen resolution (`resolveAllergens`)

The user's comma-separated list is split on commas, semicolons, newlines, and `and` / `&` / `и`. Each term is resolved against the 18 allergen families:

| Resolution | Score | Example |
| --- | --- | --- |
| Exact family name / key | 100 | `peanut` |
| Exact alias | 100 | `dairy → milk family` |
| User term contained in an alias | 92 | `lactose → milk family` |
| Alias contained in the user term | 90 | `milk allergy → milk family` |
| Fuzzy spelling (Levenshtein ≤ 1, or ≤ 2 for 8+ characters) | 74–69 | `shelfish → shellfish` |
| No dictionary match | — | kept as a literal, reported as **not expanded** |

A term outside the dictionary is still searched for literally, so a user can check a niche ingredient. However, if it is **not** found, the result is `insufficient`, not “safe”, because the engine cannot expand it into known synonyms.

### Step 5 — Segmenting the label (`splitSegments`)

The recognised text is split into sentence-like segments on `.`, `;`, `!`, `?` and newlines. Each segment is marked if it contains a trace marker such as `may contain`, `traces of`, `produced in a facility`, `может содержать`, `следы`, or `произведено на предприятии`.

A trace segment is never treated as proof that the allergen is absent. It only downgrades a match found after the marker to **medium** risk.

### Step 6 — Matching (`findPhraseMatches`, `isNegated`, `isDairyFalsePositive`)

Every alias and cross-reactive term is matched as a token phrase in each segment. Three guards run on each candidate:

1. **Negation** — “free from milk”, “milk-free”, “without milk”, “no milk”, “без молока”, “свободно от молока” and “не содержится” are recorded as **mentioned as absent** and excluded from matches. A negated mention is still displayed for transparency.
2. **Non-dairy false positives** — “coconut milk”, “soy milk”, “oat milk”, “non-dairy milk”, “milk thistle”, “cocoa butter”, “shea butter”, “cream of tartar” and “butter beans” are not treated as dairy.
3. **Direct match wins** — if the allergen itself is declared, a speculative cross-reaction for the same family is suppressed, so the card does not dilute a confirmed match with a “possible” one.

Matches are deduplicated per family, segment and source, keeping the longest phrase (for example `sodium caseinate` over `caseinate`).

### Step 7 — Risk classification and status (`analyzeLabel`)

| Source | Risk | Confidence | UI treatment |
| --- | --- | --- | --- |
| Declared in the ingredient list | `high` | confirmed | Red “Allergen found” card, “Declared ingredient” badge |
| Only after a trace / “may contain” marker | `medium` | confirmed | Red card, “May contain / traces” badge |
| Cross-reactive food | `low` | possible | “Possible cross-reaction” card with an explicit caveat |

The overall status is then chosen conservatively:

| Status | Condition | User-facing outcome |
| --- | --- | --- |
| `match` | At least one non-negated match | Warning card with the matched terms and sources |
| `no-match` | No matches, every allergen resolved, and a real ingredient heading was found | “No match found in the text we read” plus a “not a guarantee of safety” caveat |
| `insufficient` | No allergens, an unresolved term, or no ingredient heading | Amber “Manual check needed — no verdict” card |

The app deliberately does not call the `no-match` state “safe”. It reports only what was read, and it states that OCR can miss text, recipes change, and “may contain” statements may be elsewhere on the package.

> **Design note:** the engine is deliberately *explainable*. Every verdict can be traced to a concrete term found in the recognised text, with a snippet and a source, which is the correct default for any tool adjacent to health decisions.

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
| Camera | **MediaDevices.getUserMedia + Canvas** | browser-native | Live preview, camera switching, JPEG capture as a `File` |
| Persistence | **Web Storage API** | browser-native | Namespaced `localStorage` for the allergen profile and scan history |
| Unit testing | **Node.js test runner (`node:test`)** + native TypeScript type stripping | Node.js 24 | 65 deterministic engine and storage tests, no extra test dependency |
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

`ALLERGEN_FAMILIES` in `app/lib/allergen-engine.ts` defines **18 allergen families**. Each family has a stable key, a display label, ingredient-level aliases in **English and Russian**, and a list of foods that may cross-react.

| Family | Examples of recognised terms |
| --- | --- |
| Milk / dairy | milk, whey, casein, caseinate, butter, cream, cheese, yogurt, lactose, milk powder; молоко, сыворотка, казеин, сливки, творог, лактоза |
| Egg | egg, albumen, yolk, lysozyme, mayonnaise, meringue; яйцо, белок, желток, майонез |
| Peanut | peanut, groundnut, arachis, peanut butter; арахис, земляной орех |
| Tree nuts | almond, hazelnut, walnut, cashew, pecan, pistachio, marzipan; миндаль, фундук, кешью, фисташка, марципан |
| Gluten / wheat | wheat, spelt, durum, semolina, barley, rye, malt; пшеница, клейковина, ячмень, рожь, солод |
| Soy | soy, soya, soybean, soy lecithin, tofu, miso, tempeh; соя, соевый лецитин, тофу |
| Fish | cod, salmon, tuna, anchovy, sardine, fish sauce; рыба, треска, лосось, анчоус |
| Shellfish | shrimp, prawn, crab, lobster, clam, mussel, squid; креветка, краб, мидия, кальмар |
| Sesame | sesame seed, sesame oil, tahini, halva; кунжут, тахини, халва |
| Mustard | mustard seed, mustard powder, mustard oil; горчица |
| Celery / celeriac | celery, celeriac, celery salt; сельдерей |
| Lupin | lupin, lupine flour; люпин |
| Sulphites | sulphite, metabisulphite, sulfur dioxide, E220–E228; сульфит, диоксид серы |
| Corn / maize | corn, maize, cornstarch, corn syrup, dextrose, maltodextrin; кукуруза |
| Oats | oat, oatmeal, oat flour, rolled oats; овес, овсяная мука |
| Coconut | coconut, coconut milk, coconut oil; кокос |
| Latex (rubber) | latex, natural rubber latex; латекс |
| Birch pollen | birch pollen, oral allergy syndrome; пыльца березы |

Cross-reactivity is modelled separately and never presented as the same allergen:

| Primary allergen | Cross-reactive candidates (examples) |
| --- | --- |
| Milk | beef, veal, goat milk, sheep milk; говядина, телятина |
| Peanut | lupin, soy, pea, lentil, chickpea, bean, legumes; соя, горох, чечевица, бобовые |
| Gluten | oats; овес |
| Soy | pea, lentil, chickpea, bean, legumes; горох, фасоль |
| Celery | mugwort, anise, coriander, fennel, cumin; полынь, анис, кориандр |
| Latex | banana, avocado, kiwi, chestnut, potato, tomato, papaya; банан, авокадо, киви |
| Birch pollen | apple, pear, cherry, peach, plum, carrot, celery, hazelnut; яблоко, груша, морковь |

The knowledge base is a plain, typed array, so it can be reviewed and extended by a domain specialist without changing the matching algorithm. Its limitations are explicit: it is **not** a regulatory allergen list and does not cover every regional naming convention.

---

## 8. Privacy and Security Model

| Property | How it is achieved |
| --- | --- |
| **No image upload** | OCR runs in the user's browser (WebAssembly in a Web Worker); images and camera frames are never sent to a server |
| **No account, no tracking** | The app has no authentication, no cookies, no analytics scripts and no database |
| **No secrets in the client** | The project requires no API keys or environment variables; there is nothing to leak |
| **Reduced attack surface** | No API routes, no server-side request handling, no user-generated content stored |
| **Safe rendering** | React escapes all recognised text; OCR output is rendered as text, never as HTML |
| **Local file handling** | `FileReader` + Canvas only; camera streams are stopped when the modal closes; workers are terminated/released after use |
| **Local persistence only** | The allergen profile and at most 25 recent scans live in namespaced `localStorage`; they are not synced or shared, and “Forget saved list” / “Clear history” remove them |
| **Camera permission on demand** | The camera is requested only after the user opens the camera dialog; a denied permission shows guidance and never blocks file upload |
| **Explicit medical framing** | The footer, result cards and README state that the tool does not replace professional medical advice |

Deployment hardening for production on a VPS: HTTPS only, HSTS, `Content-Security-Policy` allowing only the OCR CDN (or self-hosted assets), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.

---

## 9. Repository Structure

```text
safefood/
├── app/                        # Next.js App Router (production application)
│   ├── layout.tsx              # Root layout: metadata, Geist fonts via next/font
│   ├── page.tsx                # Landing page, scan lifecycle, result and history UI
│   ├── globals.css             # Tailwind CSS 4 entry + base typography
│   ├── favicon.ico
│   ├── components/
│   │   └── camera-capture-modal.tsx  # getUserMedia preview, capture and error states
│   └── lib/
│       ├── allergen-engine.ts  # Pure matching, synonym, negation and risk engine
│       └── scan-storage.ts     # Corruption-safe localStorage profile + history
├── tests/                      # Automated tests (node:test)
│   ├── allergen-engine.test.mts
│   └── scan-storage.test.mts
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
| `preprocessImage` | Decoding, contrast enhancement and JPEG re-encoding with timeouts |
| `ScanResultCard`, `DetectedTextCard` | Warning / no-match / review states, full OCR text, copy and expand |
| `HistoryEntryCard`, `ScanHistoryPanel` | Local scan history with verdict badges, match chips and deletion |
| `UploadDemo` | Form state, allergen persistence, file validation, guarded OCR lifecycle (deadlines, cancellation, worker cleanup), matching, history writes and fail-safe notices |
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

### Run the test suite

```bash
npm test
```

Runs 65 deterministic `node:test` cases for the allergen engine and storage layer. Node.js 24+ is required for native TypeScript execution; on older Node versions, use a TypeScript runner such as `tsx`.

### Try it

1. Enter your allergens, e.g. `peanuts, milk, gluten`. The list is saved in this browser.
2. Upload a clear, well-lit photo of an ingredient label in **English or Russian**, or use **Use camera** on a phone or laptop with a webcam.
3. Press **Scan Ingredients** and review the full recognised text (scroll, expand, or copy it) and the cautious result.
4. Completed scans appear under **Recent scans**; delete individual entries or clear the history at any time.

A synthetic test label is included at [`docs/sample-label.png`](docs/sample-label.png): it declares `wheat flour`, `milk powder`, `soy lecithin` and a `may contain traces of peanuts and nuts` statement, so the allergens `peanuts, milk, gluten` should yield a warning with declared and trace matches.

> The first scan is slower (typically 5–20 s on a laptop, longer on a low-end phone) because the OCR language data must be downloaded and compiled. Later scans reuse the browser cache.

---

## 11. Available Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `dev` | `next dev` | Development server with hot reload |
| `build` | `next build` | Optimised production build |
| `start` | `next start` | Serve the production build |
| `test` | `node --test "tests/**/*.test.mts"` | Run engine and storage unit tests |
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
- [ ] A scan completes in the browser, shows the full recognised text, and adds an entry to **Recent scans**.
- [ ] The allergen profile survives a page reload, and **Forget saved list** removes it.
- [ ] On HTTPS, **Use camera** requests permission, shows a preview, and capture fills the file field; denying permission shows guidance and still allows upload.
- [ ] Uploading a corrupted or oversized file shows an error card and **no** result.
- [ ] Pressing **Cancel** during a scan stops it, restores the Scan button and produces no verdict.
- [ ] With the OCR CDN blocked, the page shows a clear OCR-load error after the timeout instead of a result.
- [ ] A label with no ingredient heading or an unknown allergen term shows **Manual check needed**, not a green result.
- [ ] The OCR assets (Tesseract worker/WASM and `eng`/`rus` trained data) are reachable from the user's region. If a CDN is blocked or slow, self-host them with Tesseract.js `workerPath`, `corePath` and `langPath` options — this is strongly recommended for deployments in mainland China.
- [ ] HTTPS is enabled (required for camera access and good practice for health-adjacent tools).
- [ ] Response headers include a Content-Security-Policy that allows the OCR asset origin.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` and `npm run build` pass in CI.
- [ ] You have confirmed the medical disclaimer is visible in the footer.

### Scaling notes

Because every scan happens on the user's device, the server only serves static assets. A single small VPS or a free Vercel plan comfortably handles a demo, and scaling is a matter of CDN capacity rather than compute. OCR cost grows with the user's device, not with your bill.

---

## 13. Configuration and Environment Variables

**None required.** The project has no `.env` file, no API keys and no server configuration. Optional runtime tuning:

| Option | Where | Default | Effect |
| --- | --- | --- | --- |
| OCR languages | `app/page.tsx` → `createWorker(['eng', 'rus'])` | English + Russian | Add `'chi_sim'` / `'chi_tra'` for Chinese labels (downloads additional trained data) |
| Allergen families and synonyms | `ALLERGEN_FAMILIES` | 18 families | Extend with new terms, derived ingredients or languages |
| Cross-reactivity rules | `crossReactive` on each family | 7 populated families | Add clinically reviewed mappings; they are always shown as “possible”, not confirmed |
| Russian morphology | `RU_ENDINGS` + `stemRu` | Common noun/adjective endings | Tune for additional inflections; add cases to `tests/allergen-engine.test.mts` |
| Non-dairy false positives | `PLANT_MILK_QUALIFIERS` + `isDairyFalsePositive` | Plant milks, cocoa/shea butter, cream of tartar, butter beans | Add product-specific exceptions after checking real labels |
| Profile storage | `ALLERGEN_STORAGE_KEY` | `safefood:allergens:v1` | Rename only with a migration plan; the profile is also capped at 2,000 characters |
| History storage | `HISTORY_STORAGE_KEY`, `HISTORY_LIMIT`, `HISTORY_TEXT_LIMIT` | `safefood:scan-history:v1`, 25 entries, 6,000 characters | Tune retention; older entries are trimmed automatically |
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
| Result says “No match found” but an allergen is present | OCR may have missed the line, the term may be outside the dictionary, or the label may use an uncommon synonym | Treat it as “not found in the text we read”, not as safe. Re-photograph the full ingredient block; if the term is unknown, add it to `ALLERGEN_FAMILIES` and a test case |
| “Manual check needed” appears | The ingredient heading was missing, or an allergen could not be expanded into known synonyms | Confirm the crop includes “Ingredients / Состав”, and check the unknown term manually. This state deliberately has no verdict |
| Camera dialog says access was blocked | The browser denied camera permission, or the site is not on HTTPS/localhost | Allow camera permission for the site, or upload a photo instead. Camera access is never required for a scan |
| Camera says it is unavailable or busy | No camera exists, another app is using it, or the device cannot provide a stream | Close the other app, switch cameras, or use the file upload. The error is shown without breaking the scan flow |
| Saved allergens/history disappear | The browser is in private mode, site data was cleared, or storage is full | Persistence is optional; re-enter the list. History is capped at 25 entries and 6,000 characters per OCR text |
| Test command fails on an older Node.js | `node:test` cannot execute `.mts` files without native type stripping | Use Node.js 24+, or run the tests through a TypeScript runner such as `tsx` |
| Chinese labels are not recognised | Only `eng` and `rus` trained data is loaded | Add `chi_sim`/`chi_tra` to `createWorker` and self-host the language files |
| 404 on assets behind a sub-path | Next.js is served from a sub-directory | Set `basePath` in `next.config.ts` and rebuild |
| ESLint fails on a fresh clone | Dependencies not installed | Run `npm ci` before `npm run lint` |

---

## 15. Current Limitations and Roadmap

SafeFood is an academic MVP. Its limitations are documented openly because they define the next engineering steps.

**Limitations**

1. **English and Russian OCR only** — Chinese, Japanese, Korean, Arabic and other scripts are not loaded yet.
2. **Curated dictionary matching, not full linguistic analysis** — the engine handles common plurals, Russian inflections, fuzzy user spellings and literal fallback, but unusual inflections, OCR typos inside words and highly technical synonyms can still be missed.
3. **Small curated knowledge base** — 18 allergen families, not the full regulatory list of allergens in every jurisdiction (e.g. the EU-14, US FALCPA, China's GB 7718). Coverage depends on the aliases that have been added.
4. **No barcode lookup** — the product must be photographed; packaged goods with an EAN/UPC could be resolved via Open Food Facts.
5. **Local-only profile and history** — data is intentionally stored in one browser, is not portable between devices, and is capped at 25 scans. Clearing site data removes it.
6. **Automated tests cover the engine and storage only** — the React scan lifecycle, camera and browser interaction paths are verified manually and with a headless-browser smoke test, but are not yet part of the repository’s test suite.
7. **Fixed timeouts** — 20 s for image preparation, 60 s for OCR initialisation and 90 s for recognition. Very slow devices or restrictive networks may need a retry, and the values are not user-configurable yet.
8. **Prototype folder is not wired into the build** — `planner/` is a design artefact.

**Roadmap**

- [ ] Make OCR timeouts configurable and add a one-click retry inside the error card.
- [ ] Add Playwright end-to-end tests for the fail-safe paths (corrupt image, oversize file, empty OCR, timeout, cancellation), camera fallback and history persistence.
- [ ] Move OCR to a server action / background service (or add a vision-language model) for difficult photos.
- [ ] Barcode scanning + Open Food Facts integration as a faster, more reliable path.
- [ ] Opt-in, exportable allergen profiles and a locally encrypted history for multi-device use.
- [ ] Chinese (`chi_sim`) OCR and a Chinese-language UI, with the GB 7718 allergen list.
- [ ] Improve fuzzy matching and per-term confidence, with highlighted text regions on the image.
- [ ] Expand the knowledge base with a clinically reviewed EU-14 / FALCPA mapping and regional synonyms.
- [ ] Self-hosted Tesseract assets and a strict Content-Security-Policy.
- [ ] PWA support (installable, offline shell) and a full WCAG 2.1 AA audit.
- [ ] Extract the remaining landing-page sections into components and document them with Storybook.

---

## 16. Learning Outcomes and Engineering Competencies

This project demonstrates the following competencies, each traceable to code in the repository:

| Competency | Evidence in the repository |
| --- | --- |
| **Modern front-end engineering** | Next.js 16 App Router, React 19 hooks, TypeScript strict mode, Tailwind CSS 4 |
| **Applied browser APIs** | FileReader, Canvas 2D pixel manipulation, Web Workers, WebAssembly, drag-and-drop events, `getUserMedia`, `localStorage`, Clipboard API |
| **Applied OCR / lightweight ML** | Tesseract.js worker lifecycle, language packs, confidence-affecting preprocessing |
| **Knowledge representation** | Typed allergen families, alias expansion, cross-reactivity rules, morphology, negation patterns and risk heuristics |
| **Test engineering** | 65 deterministic `node:test` cases documenting safety-relevant matching and storage behaviour; tests run on native TypeScript |
| **Product thinking** | Narrow scope, no-account onboarding, transparent OCR text, cautious outcomes, linked authoritative sources |
| **Accessibility (a11y)** | Landmarks, labelled inputs, keyboard-operable drop zone, camera dialog focus handling, visible focus rings, `aria-live`, `role="alert"` |
| **Privacy-by-design** | Zero-upload architecture, local-only storage, no tracking, no secrets, minimal data collection |
| **Fail-safe design** | Explicit error states, deadlines, abort signals, worker cleanup, and no verdict on failure or an incomplete read — health-adjacent UX that never guesses |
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
