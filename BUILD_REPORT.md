# SENTROBYTE website upgrade

## Homepage update from the walkthrough

The first screen has less space above the headline. The globe no longer adds a panel underneath when the pointer moves. The Services menu opens directly under the navigation control. In Interactive Digital Nexus only a click, tap or keyboard activation commits the selection. Hover gives each tile a small lift and a faint preview of its own service image. The architecture tags and process steps respond individually.

Technology expertise now highlights Google Workspace, Zoho Workplace, Microsoft 365 administration and web application support. The FAQ and footer use named WhatsApp links. The Contact page retains its existing WhatsApp action with the repeated phone label removed. The destination number remains part of the WhatsApp URL. The service detail pages and illustration assets are preserved.

Browser checks exercised the hero, service tabs, WhatsApp links and dropdown alignment at 320, 390, 768, 971, 1024, 1366 and 1440 pixels. The root publishing files are included with the editable project.

## Release and source

The working repository was `mathew-18/sentrobytee`. Its starting commit was `d43e3641a578ef585ea7d30577e1b41e44d7021d`. The live homepage returned HTTP 200 and its HTML matched the checkout after line-ending normalization. An archive of that commit was saved in the checkout's ignored verification directory before replacing tracked implementation files. The existing Next.js, React and TypeScript project, native CSS, Lucide icons, fonts, artwork and deployable root layout were retained. The publication target throughout this release is **https://mathew-18.github.io/sentrobytee/**.

## Visitor experience

The homepage opens directly into its hero. **Enter the Digital Nexus** scrolls to the original ten-button selector and associated image. Selecting a division changes the image, service description, stack and related-service links. The globe reflects the selected division. Each of its ten points opens the corresponding service directly, with labels on the globe and a stable headline. Mouse proximity illuminates nearby routes, while links support touch and keyboard navigation. The existing separate filterable service directory remains available.

The hero combines the approved globe artwork with a rotating, orthographically projected spherical mesh, front-face beacons, animated routes and pointer parallax. The photographic continents form the backdrop. The coordinate surface rotates. This approach uses Canvas and SVG without an additional 3D engine. Particle fields respond to the pointer, use fewer points on narrow screens, and suspend their animation out of view. Motion controls respect the system preference and remember an explicit pause for the current tab. Reduced-motion users can advance simulation stages manually. The site also includes animated image changes, circuit and timeline reveals, hover depth and optional cross-document transitions in supporting browsers.

The process now follows Discover, Plan, Design, Implement, Secure, Support and Optimize. The homepage, mega menu, industry directory, technology labels, concept projects, contact channels, legal routes and footer still use the repository's business content. The approved original logo is byte-identical to the baseline. The photo assets are reused from the existing site. The new illustrations are code-rendered drawings.

## Service page changes

Each original service route retains its own hero, scope, problems addressed, outcomes, procedures, technologies, FAQs, related services and enquiry links. Each now has a dedicated interactive drawing alongside its existing inspector. Visitors can select individual stages or play and pause the sequence. On small screens they can enlarge and pan the drawing and read its stage description below.

| Existing route | Technical representation and user interaction |
| --- | --- |
| `services/support/` | Choose an inventory asset and follow its support ticket through identification, assignment, diagnosis, verification and closure. |
| `services/network/` | Trace ISP → ONT → router → firewall → core → access VLANs. Compare loss and restoration of the staff uplink against the unaffected server segment. |
| `services/servers/` | Select a rack host. Boot the hypervisor, allocate example vCPU/RAM, start guests and check services. |
| `services/hardware/` | Inspect eight components, switch between assembled and exploded board views and step through assembly and POST checks. |
| `services/security/` | Inspect permitted HTTPS, denied guest access, unsolicited inbound traffic and a verified VPN scenario. Trace policy classification, enforcement and logging. |
| `services/storage/` | Inspect a four-bay NAS, a local snapshot, an independent versioned backup, a remote copy and a verified restore. |
| `services/web/` | Change the browser viewport and trace an authenticated request through the application and private database to rendering and deployment. |
| `services/cloud/` | Inspect a load balancer and private VMs, add a second instance, and trace database backup and hybrid connectivity. |
| `services/automation/` | Switch between a document that needs review and a validated input. Trace extraction, review or bypass, ERP write and reporting. |
| `services/consulting/` | Review the asset and evidence checklist, locate an illustrative finding in a risk matrix and follow it into a remediation roadmap. |

## Validation

| Check | Result |
| --- | --- |
| Dependency installation | Frozen lockfile installation succeeded on Windows with Node 24 and pnpm 11.25.0. |
| TypeScript and production build | Next.js production build completed its TypeScript phase and produced 19 content routes plus a custom 404. The standalone TypeScript check also passed. |
| Root publishing build | The supplied PowerShell preparation script built the production browser bundle, prerendered the routes and synchronized the publishing files into the root of the existing checkout. |
| Automated tests | All 19 passed. Eighteen cover backend contracts and one validates the root publishing tree, metadata, fonts, resource references and intro removal. The original repository has no separate lint command. |
| Desktop, tablet and mobile | Edge/Chromium checked all 19 content routes at widths of 1440, 768, 390 and 320 pixels. Checks included headings, images, overflow, navigation, all ten selector images, and paths under the exact repository prefix. |
| Interaction checks | Exercised the hero CTA, globe destinations, related links, mouse hover, keyboard mega menu and Escape, touch-emulated mobile menu, all ten service labs, lab stages, hardware explosion, automation branching, mobile diagram zoom and FAQs. Checked rotation, pause and tab-session persistence, reduced motion, simulation playback and pause. |
| Forms and assistant | Verified the unconfigured static states and WhatsApp destination. With an intercepted local test fixture, exercised required fields, unsuccessful submission with retained values, success with a confirmed reference, and the assistant's request/reply path. |
| Paths and exports | Validated local references and fragment links in both the root release and Next.js export. The project library resolves its non-default fragments on the client. All 19 Next export routes were also served over HTTP, with direct service refresh and interactive hydration checks. |
| Archive | The packager checked the required source and assets, excluded caches, credentials files, Git history and dependencies, verified CRCs, extracted the ZIP, compared extracted files byte-for-byte and audited its published paths. Known private-key and common provider token patterns were scanned. |

## Backend and publication

The ready-to-publish root contains `index.html`, local assets and a directory index for every route. The optional Actions workflow can build the same application through the Next.js export. The README documents each publishing method. Public deployment of this revision still requires a push to the owner's repository. The tests used the exact repository path on local HTTP servers.

WhatsApp opens a draft to **+91 88254 77751**. Online enquiry delivery requires a deployed HTTPS backend with D1 or a webhook receiver. Live AI requires server-side model credentials. The browser only needs the backend's public origin. No real enquiry or billable model call was sent. All infrastructure, policy, device-health and AI-processing lab states are illustrative. Browser mobile tests used emulation. Physical-device testing, field Core Web Vitals, and the public deployment run are outside the local validation results.

## File inventory

**Existing implementation files modified**

The homepage follow-up also updates `components/Catalogue.tsx`, `components/Shared.tsx`, `styles/globe.css` and `styles/site.css`.

- `components/Home.tsx`, `NexusHero.tsx`, `Nav.tsx`, `Atmosphere.tsx`, `ServiceLab.tsx`, `Legal.tsx`, `Contact.tsx` and `Assistant.tsx`.
- `lib/site.ts`, `pages/_app.tsx`, `styles/nexus.css`, `portable/404.html`, `scripts/build-portable.mjs` and `scripts/prepare-root.ps1`.
- `.gitignore`, `README.md`, `WORKER.md` and this build report.
- Regenerated the homepage, 18 other content page indexes, `404.html`, `assets/site.css`, `assets/site.js`, `robots.txt` and `sitemap.xml`.

**New implementation files**

- `components/ArchitectureBench.tsx` and `components/labSequences.ts` contain the ten technical illustrations and walkthroughs.
- `components/Motion.tsx` and `components/OrbitalField.tsx` contain motion preferences, reveal handling and the rotating projection.
- `styles/engineering.css` styles the drawings, transitions and responsive controls.
- `scripts/portable-resolver.mjs` handles Windows project paths with restricted parent-directory permissions.
- `tests/pages-release.test.mjs` checks the prebuilt publication tree.

**Removed file**

- `components/Experience.tsx` contained the retired welcome dialog, first-entry preference, guided tour and replay handling. Scroll reveals are now handled independently. The original welcome artwork remains in the asset collection.

