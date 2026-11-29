# Howie Nguyen — Portfolio

A recruiter-focused portfolio built with React 19.3, TypeScript 7, Vite, and Tailwind CSS 4. A new React Three Fiber interface sculpture and anime.js 4 depth choreography form the main hero. Selected work, career experience, résumé, and contact details remain directly readable. The old room-based studio and its separate navigation mode have been removed.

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

`npm run format:check` checks repository formatting. Archived components under `src/features/` are retained from the original portfolio and excluded from TypeScript compilation; the active page is `src/components/pages/RecruiterPortfolioPage.tsx`.

## Content and structure

- `src/quarks/portfolio.css`: shared color, typography, and utility tokens.
- `src/components/atoms/`: small reusable controls.
- `src/components/molecules/ContactAction.tsx`: shared contact dialog with email copying, Gmail, and email-app options.
- `src/components/organisms/PortfolioHero/`: responsive perspective layers, animation, pointer response, and motion preferences.
- `src/components/three/InterfaceSculpture/`: original Three.js device geometry, local screenshot textures, lighting, and rendering lifecycle.
- `src/components/organisms/PortfolioWork/`: selected project case studies and screenshots.
- `src/components/organisms/Portfolio{Navigation,Experience,About,Contact}.tsx`: main content sections.
- `src/components/templates/RecruiterLayout.tsx`: page shell and navigation.
- `src/data/`: experience, project, and contact information.
- `public/resume.html`: independently accessible, printable résumé. Update it alongside experience and project data when career details change.
- `docs/portfolio-design-research.md`: seven open-source portfolio references, observations, and design rationale.

The hero is decorative; meaningful text and links remain HTML. Hover response is restricted to fine pointers. Reduced-motion preferences show a static composition, and visibility checks stop offscreen rendering. The scene is lazy-loaded after the page content; browsers without WebGL receive the CSS depth fallback.

## Vercel

The GitHub repository is `Howie315/portfolio-howie2`, with `main` as the production branch. The connected Vercel project is `howie`, in Howie315's team. Use the Vite preset, Node.js 24, `npm run build`, and output directory `dist` (also recorded in `vercel.json`).

Validate type checking, production build, mobile navigation, résumé, contact links, screenshot framing, reduced motion, WebGL fallback, and scene lifecycle before pushing to `main`. Browser captures are kept in ignored `output/playwright/`; do not commit browser session state or credentials.
