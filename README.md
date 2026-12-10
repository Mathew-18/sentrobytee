# SENTROBYTE — Digital Nexus

This project contains the editable Next.js/React/TypeScript website **and its ready-to-host production files**. The existing ten-button service selector, approved brand, company pages and WhatsApp integration are retained. The homepage opens straight into the hero. Ten architecture simulations run locally.

The top-level `index.html` is the homepage for GitHub Pages. The publishing target is **https://mathew-18.github.io/sentrobytee/**.

## 1. Publish the supplied release from Windows

Open the existing `mathew-18/sentrobytee` checkout in VS Code, then open its PowerShell terminal. Save or commit your own pending changes before extracting over matching files. Download the ZIP or set `$releaseZip` to its actual path. If you only have the GitHub repository online, clone it once with GitHub Desktop and open that checkout.

```powershell
git remote get-url origin
git status --short
# Confirm the remote is mathew-18/sentrobytee and your local work is saved.
$releaseZip = Join-Path $env:USERPROFILE 'Downloads\SENTROBYTE_COMPLETE_WEBSITE.zip'
Expand-Archive -LiteralPath $releaseZip -DestinationPath . -Force
Test-Path .\index.html
Test-Path .\assets\site.js
Test-Path .\services\network\index.html
# The upgrade retires this component. ZIP extraction cannot remove an old tracked file.
git rm --ignore-unmatch -- components/Experience.tsx
git status --short
git add --all
git commit -m "Upgrade Sentrobyte service simulations and homepage"
git push origin main
```

Adjust the download path if necessary. The three path checks should print `True`. GitHub Desktop can also commit and push these extracted files. Git handles the complete project tree in one commit.

In the repository's **Settings → Pages → Build and deployment**, choose **Deploy from a branch → main → /(root)** and save. Open **Actions → pages build and deployment**. When the deployment succeeds, use **Settings → Pages → Visit site**. Visit a service directly and refresh it, for example `https://mathew-18.github.io/sentrobytee/services/network/`.

**The homepage must be at the repository root.** The published folder is `/(root)`. Extracting the ZIP into another folder inside the repository will move the entry point. The static release has ordinary visible asset directories and directory indexes. Relative links keep the repository segment in asset and navigation URLs. The root `.nojekyll` marker enables direct static serving.

## 2. Install and run the editable project

Use Node.js 24 and pnpm 11.25.0. Open the directory containing `package.json` in VS Code.

```powershell
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile --ignore-scripts
pnpm exec next dev --webpack
```

Open the local URL printed by the server. Press Ctrl+C to stop it. To test the full Node-hosted version with API routes:

```powershell
pnpm typecheck
pnpm test
pnpm build
pnpm start
```

## 3. Update content, rebuild and republish

| Location | Editable material |
| --- | --- |
| `components/Home.tsx`, `NexusHero.tsx`, `OrbitalField.tsx` | Homepage, connected globe, rotating coordinate mesh and service selector |
| `components/ServiceLab.tsx`, `Detail.tsx` | Service inspectors and detailed service pages |
| `components/ArchitectureBench.tsx`, `labSequences.ts` | Ten interactive drawings, steps and the text alternative for each stage |
| `components/Motion.tsx`, `Atmosphere.tsx`, `styles/engineering.css` | Motion preferences, particle response and drawing styles |
| `content/services.json` | Service scope, technologies, FAQs, cross-links and enquiry wording |
| `content/editorial.json` | Industries, project concepts and technology categories |
| `config/business.json` | Approved public contact and brand details |
| `public/brand/`, `public/art/`, `public/nexus-art/` | Logo, existing artwork and new campaign artwork |
| `styles/site.css`, `nexus.css`, `globe.css` | Layout, typography, atmosphere, service themes and motion |
| `design/` | Approved original PNG, inventory and image briefs |
| `portable/`, `scripts/` | Browser hydration, static rendering and publishing scripts |

Edit files under these source directories. To rebuild the static release and sync it into the repository root:

```powershell
pwsh -NoProfile -File .\scripts\prepare-root.ps1
```

For Windows PowerShell 5.1 use `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\prepare-root.ps1` instead. This switch applies to that process. The script sets the canonical URL, builds the pages into `dist/portable`, and copies the deployable files to the root. Reapply any custom public API origin in the root `site-config.js` after rebuilding. Check the changes, then commit and push them to `main`.

For a local preview with the repository path, from the project root:

```powershell
$previewRoot = Join-Path (Get-Location) 'dist\preview'
$previewSite = Join-Path $previewRoot 'sentrobytee'
New-Item -ItemType Directory -Force $previewSite | Out-Null
Copy-Item .\dist\portable\* $previewSite -Recurse -Force
py -m http.server 8080 --bind 127.0.0.1 --directory $previewRoot
```

Visit `http://127.0.0.1:8080/sentrobytee/`. Python 3 is required for this preview command only.

## 4. Optional build-on-push workflow

The project also supports Next.js static generation with `.github/workflows/pages.yml`. Use this workflow if you prefer GitHub to rebuild after source edits. Choose **GitHub Actions** as the Pages source and enable the supplied workflow. For the **branch-root method above**, disable the custom **Deploy Sentrobyte to GitHub Pages** workflow on its Actions screen if already enabled, so the branch deployment is the only publisher.

To build the workflow artifact locally:

```powershell
$env:SITE_URL = 'https://mathew-18.github.io/sentrobytee'
$env:NEXT_PUBLIC_BASE_PATH = '/sentrobytee'
pnpm build:pages
```

The workflow publishes `dist/pages`. It includes the route HTML, Next.js assets and route data. Clear `NEXT_PUBLIC_BASE_PATH` before running a domain-root development server in the same PowerShell session.

## 5. Enquiries and AI

WhatsApp opens a draft addressed to **+91 88254 77751**. The visitor sends it in WhatsApp. Service exploration, the interactive globe and demonstration labs run entirely on the static site.

Live AI replies and direct form delivery need a backend. Follow **WORKER.md** for the optional Cloudflare Worker, D1 database or webhook receiver. Set the Worker’s `ALLOWED_ORIGIN` to `https://mathew-18.github.io`. On the branch-root release, put **only** the backend’s public HTTPS origin into `site-config.js`. On the Actions build, set the repository variable `NEXT_PUBLIC_API_ORIGIN` and rebuild.

The backend reads `AI_BASE_URL`, `AI_MODEL` and `AI_API_KEY`. Enquiries require the `ENQUIRIES` D1 binding with the supplied SQL schema or a `CONTACT_WEBHOOK_URL` returning an accepted receipt. The webhook can use `CONTACT_WEBHOOK_TOKEN`. Keep credentials on the backend. The supplied `.env.example` documents the variables without secret values.

See **BUILD_REPORT.md** for validation results and **design/IMAGE-MANIFEST.md** for the complete original-scene inventory.
