# Howie Nguyen — Portfolio

A recruiter-focused portfolio built with React 19.3, TypeScript 7, Vite, and React Three Fiber. The Valley of the End environment runs behind readable HTML, with animated water and rain, physical project displays, a particle globe, and optional WebGPU portrait/contact effects. Anime.js handles the hero entrance. Tailwind CSS 4 supplies the existing CSS baseline.

## Development

Use Node.js 24 (see `.nvmrc` and `.node-version`).

```sh
npm ci
npm run dev
```

```sh
npm run typecheck
npm run build
npm run preview
```

`npm run format:check` checks repository formatting. `npm run lint` enforces const arrow functions and disallows nested ternaries using the ast-grep rules in `ast-grep/rules/`. `npm run lint:rules` verifies the rules against valid and invalid TypeScript, TSX, and JavaScript fixtures. React error-boundary class methods remain methods. The active page is `src/components/pages/RecruiterPortfolioPage.tsx`; earlier unused designs and the CRA/Jest scaffold have been removed. All remaining source code is included in TypeScript checks.

## Browser checks

```sh
npx playwright install chromium
npm run check
```

`check` runs Prettier, ast-grep and its rule fixtures, type checking, the production build, and the maintained Playwright suite in `tests/`. `npm test` runs against an existing build, starting and stopping its own preview on port 4173. `npm run test:ui` opens Playwright's test UI. Reports, traces, and screenshots are ignored by Git.

The suite covers all eight source-image dialogs and captions, keyboard/focus restoration, contact email copying, mobile navigation, responsive overflow, reduced-motion/no-graphics fallbacks, queued project transitions, idle rendering, graphics-context loss, and the shared WebGPU gates. The shader lifecycle check requires a real WebGPU adapter and is explicitly skipped when unavailable; WebGL checks likewise require WebGL2. No phone frame-rate benchmark is implied.

To check an already-deployed site, set `PLAYWRIGHT_BASE_URL` to its URL before running `npm test`; this skips the local preview. `PLAYWRIGHT_CHANNEL=chrome` selects installed Chrome instead of Playwright's bundled Chromium.

## Content and structure

- `src/quarks/portfolio.css`: shared color, typography, and utility tokens.
- `src/components/atoms/`: small reusable controls.
- `src/components/molecules/ContactAction.tsx`: shared contact dialog with email copying, Gmail, and email-app options.
- `src/components/organisms/PortfolioHero/`: HTML introduction and motion-safe entrance.
- `src/components/three/WaterfallValley/`: model, animated water, rain, and scene rendering.
- `src/components/three/ProjectPreview/`: procedural device displays and queued cinder transitions.
- `src/components/three/ParticleGlobe/`: experience-section particle renderer.
- `src/components/organisms/PortfolioWork/`: selected project case studies and screenshots.
- `src/components/organisms/Portfolio{Navigation,Experience,About,Contact}.tsx`: main content sections.
- `src/components/templates/RecruiterLayout.tsx`: page shell and navigation.
- `src/data/`: experience, project, and contact information. Each project owns its stable ID, display metadata, images, and image captions; the page renders records without positional lookups.
- `src/hooks/useWebGPUVisibility.ts`: shared capability, preference, focus, and viewport gate. The portrait uses a 60 px visibility margin and contact uses 120 px. Heavy shader imports stay in lazy modules.
- `src/hooks/useClipboard.ts`: shared Effect-backed clipboard workflow for the contact dialog and footer, including permission-failure status and dialog reset.
- `public/resume.html`: independently accessible, printable résumé. Update it alongside experience and project data when career details change. Run `npm run resume:export` to regenerate `public/Howie_Nguyen_Resume.pdf` with Playwright Chromium, then commit both. The PDF is served as a direct download; the Vercel build does not run Chromium. See `docs/resume-review.md` for the content/format review.
- `docs/supporting-3d-research.md`: primary references, observations, design rationale, and graphics budgets.

The graphics are decorative; meaningful text and links remain HTML. Hover response is restricted to fine pointers. Reduced motion shows static artwork. Supporting effects pause or unmount offscreen; the Valley remains continuous across sections and pauses in hidden tabs or through Scene controls. Browsers without WebGL retain the still artwork, and browsers without WebGPU retain the portrait and contact background. Model attribution is recorded in `docs/valley-assets.md` and displayed on the page.

## Vercel

The GitHub repository is `Howie315/portfolio-howie2`, with `main` as the production branch. The connected Vercel project is `howie`, in Howie315's team. Use the Vite preset, Node.js 24, `npm run build`, and output directory `dist` (also recorded in `vercel.json`).

Validate type checking, production build, mobile navigation, résumé, contact links, screenshot framing, reduced motion, WebGL fallback, and scene lifecycle before pushing to `main`. Browser captures are kept in ignored `output/playwright/`; do not commit browser session state or credentials.
