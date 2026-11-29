# Portfolio refresh verification

Checked November 29, 2026. Scope and subsequent user corrections are recorded in `portfolio-refresh-spec.md`.

## Final design direction

The old room, its separate URL mode, links, camera rigs, scene panels, fallback map, and unused background engine have been removed from the source. The single portfolio page now has an original React Three Fiber interface sculpture in its hero: beveled desktop/mobile displays, real project screenshots, layered geometry, lighting, and a coral connector. Anime.js owns the surrounding DOM entrance and CSS depth/parallax; R3F owns mesh transforms.

The prior optional-studio decision was superseded by the user's explicit request to remove it. A legacy `?view=studio` query now renders the main portfolio; it does not load an old room.

## Review

Luna agents researched the reference portfolios, implemented the hero and scene in separate modules, and audited scene lifecycle, texture dimensions, resource ownership, and component contracts. The shared object models and component props use interfaces; scalar alternatives and tuples remain type aliases. Custom rounded-box and tube geometries have explicit cleanup; cached loader textures remain shared.

## Validation

- TypeScript 7.0.2 checks and a Vite production build pass with React/React DOM 19.3.1 and React Three Fiber 9.8.2. The production build was also run under Node.js 24, the Vercel runtime.
- `npm audit` reports zero vulnerabilities.
- The new R3F scene renders in the browser and replaces the CSS loading fallback after local screenshot textures resolve.
- Browser layouts at widths 320, 390, 768, and 1366 have no horizontal overflow.
- Scrolling the hero out of view clears its active state; the scene switches from continuous to demand rendering, and the DOM animation/scroll callbacks clean up.
- A fresh browser context with reduced motion renders the static visual, loads no R3F/Three scene resources, creates no canvas, and runs zero decorative animations.
- A fresh browser context with WebGL blocked renders the static visual with no page errors. Headline, work, résumé, and contact links remain HTML.
- No old studio links remain. The former query URL shows the current main page.
- Sizzle thumbnails show the full 1196×787 landscape screenshots with `object-fit: contain`; all four load and remain uncropped at desktop and phone widths.
- The screenshot viewer uses a native modal with Escape closing, keyboard focus containment, and focus restoration. The mobile menu closes after navigation; email copying announces success.
- Both “Get in touch” controls open an on-page contact dialog instead of depending on a configured email app. Copying, clipboard-failure guidance, Gmail/email-app links, mobile sizing, initial focus, Tab containment, Escape closing, and focus restoration were checked in the built preview.
- The revised MCP/AWS experience bullet is kept in both `src/data/experience.ts` and `public/resume.html`.
- Changed-file formatting and diff whitespace checks pass. Browser captures are in ignored `output/playwright/`.

## Existing validation limits

There is no configured `npm test` runner. The behavior above was checked with Playwright CLI against the built preview; the retained CRA-era test file is not a claim of a passing unit-test suite.

The repository-wide Prettier command reports pre-existing formatting debt in untouched legacy files. Only changed files were formatted in this refresh. Device-dependent WebGL performance/deprecation warnings may still appear, while the checked flows have no JavaScript page errors.

## Deployment target

The existing Vercel project is `howie`, connected to `Howie315/portfolio-howie2`, branch `main`, using Vite, Node.js 24, `npm run build`, and output directory `dist`.
