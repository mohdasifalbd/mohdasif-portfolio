# mohdasif-portfolio — MOHD ASIF Professional Portfolio

Official production-grade personal portfolio website for **Mohd Asif**.

* **Brand**: MOHD ASIF
* **Domain**: [https://mohdasif.co.in](https://mohdasif.co.in)
* **Official Tagline**: *Technology. Infrastructure. Innovation.*
* **Role**: Senior IT Support Engineer & Infrastructure Specialist
* **Website Type**: Personal professional portfolio ONLY (Not an agency, business, or commercial consultancy).
* **Privacy Standard**: Public professional data only. No private telephone numbers, residential addresses, or confidential corporate credentials.

---

## 1. Technology Stack

* **Core Framework**: React 18 + TypeScript (Strict Mode)
* **Bundler & Tooling**: Vite 5
* **Routing**: React Router v6
* **Icons & Micro-Interactions**: Lucide React + CSS Hardware-Accelerated Animations
* **Automated Testing**: Vitest 2 + React Testing Library + jsdom
* **Design System**: Bespoke CSS Tokens with full Dark (#090E1B) and Light mode support
* **Hosting Target**: Cloudflare Pages (Static-First Architecture)

---

## 2. Project Architecture & Directory Structure

```
mohdasif/
├── public/
│   ├── brand-mark.png          # Official MA geometric emblem (light mode)
│   ├── brand-mark-dark.png     # Official MA geometric emblem (dark mode)
│   ├── favicon.svg             # Custom vector MA monogram icon
│   ├── favicon.png             # Crisp PNG favicon
│   ├── og-image.svg            # 1200x630 vector social sharing card
│   ├── robots.txt              # Search engine directives pointing to sitemap
│   ├── sitemap.xml             # XML sitemap indexing all canonical routes
│   └── _headers                # Cloudflare Pages strict security headers (CSP, HSTS, etc.)
├── src/
│   ├── components/
│   │   ├── ArchitectureDiagrams.tsx # Interactive infrastructure topology blueprints & flow matrix
│   │   ├── Badge.tsx           # Typed technology, category, and status badges
│   │   ├── CommandPalette.tsx  # Global Ctrl+K command modal with search & quick actions
│   │   ├── ContactForm.tsx     # Accessible form with honeypot & mailto dispatch
│   │   ├── Container.tsx       # Reusable layout container with size variants
│   │   ├── ImpactDashboard.tsx # Operational telemetry strip with verified enterprise metrics
│   │   ├── IncidentCaseStudies.tsx # 7-step RCA runbooks with telemetry and remediation scripts
│   │   ├── PowerShellTerminal.tsx # Simulated elevated PowerShell console with runbook commands
│   │   ├── SEO.tsx             # Dynamic metadata, document title, JSON-LD schema
│   │   ├── SiteLayout.tsx      # Header, mobile drawer, theme toggle, Ctrl+K listener, footer
│   │   └── TechEcosystem.tsx   # Categorized technology wall with honest experience classifications
│   ├── data/
│   │   └── site.ts             # Verified single-source data (skills, timeline, RCA runbooks, topology)
│   ├── pages/
│   │   ├── About.tsx           # Verified professional biography and operational principles
│   │   ├── Achievements.tsx    # Certifications and verified competencies
│   │   ├── Blog.tsx            # Technical notes and diagnostic runbooks
│   │   ├── BlogPost.tsx        # Individual article view with architecture flow & copyable code
│   │   ├── Contact.tsx         # Secure inquiry interface and direct channels
│   │   ├── Home.tsx            # Executive homepage with hero, telemetry, terminal & blueprints
│   │   ├── Journey.tsx         # Chronological career timeline & incident RCA deep-dives
│   │   ├── NotFound.tsx        # 404 recovery page with route shortcuts
│   │   ├── Resume.tsx          # Printable and vector PDF-ready Curriculum Vitae
│   │   └── Skills.tsx          # 9-domain taxonomy & comprehensive technology ecosystem
│   ├── App.tsx                 # Full production route configuration
│   ├── main.tsx                # Application bootstrap with StrictMode & BrowserRouter
│   └── styles.css              # Pure CSS design system and responsive tokens (Dark #090E1B & Light)
├── tests/
│   ├── setup.ts                # Vitest & jsdom setup with scrollIntoView mock
│   ├── blog.test.tsx           # Blog listing and single article tests
│   ├── commandPalette.test.tsx # Ctrl+K command palette search, navigation & shortcut tests
│   ├── contact.test.tsx        # Form validation and honeypot tests
│   ├── navigation.test.tsx     # Route mapping and header navigation tests
│   ├── skills.test.tsx         # 9 enterprise technical skill categories and filter tests
│   ├── terminal.test.tsx       # Interactive PowerShell terminal command execution tests
│   └── theme.test.tsx          # Dark/light theme toggling and mobile menu tests
├── screenshots/                # Visual verification captures (desktop, mobile & components)
├── index.html                  # HTML entrypoint with Space Grotesk, Inter & JetBrains Mono
├── package.json                # Project dependencies and script declarations
├── tsconfig.json               # TypeScript project references
├── tsconfig.app.json           # Application TypeScript strict configuration
├── tsconfig.node.json          # Build-tooling TypeScript configuration
└── vite.config.ts              # Vite and Vitest test configuration
```

---

## 3. Getting Started & Local Development

### Requirements
* Node.js 20 or newer
* npm 10 or newer

### Installation
```powershell
cd d:\notes\mohdasif
npm install
```

### Launch Development Server
```powershell
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 4. Quality Assurance & Automated Testing

### Run Automated Tests
```powershell
npm test -- --run
```
* **Test Suite**: 7 test files, **33 automated integration and unit tests (100% passing)**.
* **Coverage**: All routes, theme switching, mobile drawer navigation, contact validation, anti-spam honeypot, technical skills filtering, blog article code copying, PowerShell terminal commands (`help`, `ad-audit`, `network-test`, `runbook`, `whoami`, `skills`, `clear`), and `Ctrl+K` command palette interactions.

### Run Production Build & Type Checks
```powershell
npm run build
```
Executes `tsc -b` for strict zero-error TypeScript validation followed by Vite production bundling into `dist/`.

### Preview Production Build
```powershell
npm run preview
```
Serves the compiled production build locally for verification at `http://localhost:4173`.

---

## 5. Lighthouse Audit Performance

Empirical audit conducted on the production build via headless Chrome:
* **Performance**: **100 / 100**
* **SEO**: **100 / 100**
* **Best Practices**: **100 / 100**
* **Accessibility**: **96 / 100**

---

## 6. Cloudflare Pages Deployment Guide

The project is fully configured for zero-configuration Cloudflare Pages deployment:
1. **Build Command**: `npm run build`
2. **Build Output Directory**: `dist`
3. **Environment**: Node.js 20+
4. **Custom Domain**: Connect `mohdasif.co.in` via Cloudflare Dashboard after explicit user authorization.
5. **Security Headers**: `public/_headers` provides automatic Content-Security-Policy, HSTS, and X-Content-Type-Options.

>>>>>>> d6a5422 (Initial commit - MOHD ASIF Professional Portfolio)
