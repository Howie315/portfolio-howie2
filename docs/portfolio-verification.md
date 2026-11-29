# Portfolio refresh verification

Checked November 29, 2026. Scope and subsequent user corrections are recorded in `portfolio-refresh-spec.md`.

## Final design direction

The old room, interface sculpture, and procedural guardian scene have been removed. The single portfolio page now uses the user-supplied **Valley Of The End** GLB, credited to JMARTZ504 under CC BY 4.0. Its existing river and waterfall meshes receive animated materials, spray, and mist. Daylight/dusk, optional refractive lens rain, and a pause control are HTML buttons. Cinder transitions connect the lighting states. Anime.js owns the DOM entrance; R3F owns the landscape rendering. The dark contact panel progressively loads the requested WebGPU halftone cursor trail.

The prior optional-studio decision was superseded by the user's explicit request to remove it. A legacy `?view=studio` query now renders the main portfolio; it does not load an old room.

## Review

Luna agents inspected the live waterfall reference, checked its current public source tree, implemented scene and effect modules, researched licensed assets, and reviewed lifecycle and component contracts. Object models and props use interfaces; scalar alternatives remain type aliases. Shared quark palettes define scene colors. Custom geometry, materials, noise textures, and render targets have explicit cleanup; the GLTF loader cache retains shared model geometry. See `anime-valley-design.md` and `valley-assets.md` for provenance and design decisions.

## Validation

- TypeScript 7.0.2 checks and a Vite production build pass with React/React DOM 19.3.1 and React Three Fiber 9.8.2. The production build was also run under Node.js 24, the Vercel runtime.
- `npm audit` reports zero vulnerabilities.
- The R3F scene and all custom shaders compile and render in Chromium. Desktop and portrait stills of the same model supply loading/failure and reduced-motion artwork.
- The user-supplied GLB was reduced from 9,205,084 to 3,217,248 bytes with texture resizing and WebP encoding. glTF validation reports no errors or warnings. The model's CC BY 4.0 credit is visible and its attribution route returns HTTP 200.
- Rendered canvas pixels change while the waterfall runs and stay identical after Pause. The wet lens also holds its pixels when paused; switching rain off changes the rendered image.
- Daylight/dusk controls work from the keyboard. The cinder composite renders the frozen outgoing scene and live incoming scene; no shader compilation or JavaScript errors were observed in the tested flows.
- The exact six-node cursor-trail graph passes the skill's verification script. The contact trail was visually inspected in a browser with an available WebGPU adapter, using screen blending at 0.64 opacity. Contact remains clickable above it. Forced colors and leaving the contact section unmount its canvas; touch uses the static background.
- All eight project images were individually decoded in the production preview. The résumé and model routes return HTTP 200.
- Browser layouts at widths 320, 390, 768, and 1440 have no horizontal overflow; scene controls stay inside the frame.
- Scrolling the hero out of view clears its active state; the scene switches from continuous to demand rendering, and the DOM animation/scroll callbacks clean up.
- A fresh browser context with reduced motion renders the static visual, loads no R3F/Three scene resources, creates no canvas, and runs zero decorative animations.
- A fresh browser context with WebGL blocked renders the static visual with no page errors. Headline, work, résumé, and contact links remain HTML.
- No old studio links remain. The former query URL shows the current main page.
- Sizzle thumbnails show the full 1196×787 landscape screenshots with `object-fit: contain`; all four load and remain uncropped at desktop and phone widths.
- The screenshot viewer opens synchronously and uses a native modal with Escape closing and focus restoration. Its ref cleanup avoids queued close events during React's development ref replay. The mobile menu closes after navigation; email copying announces success.
- Both “Get in touch” controls open an on-page contact dialog instead of depending on a configured email app. Copying, clipboard-failure guidance, Gmail/email-app links, mobile sizing, initial focus, Tab containment, Escape closing, and focus restoration were checked in the built preview.
- The revised MCP/AWS experience bullet is kept in both `src/data/experience.ts` and `public/resume.html`.
- Changed-file formatting and diff whitespace checks pass. Browser captures are in ignored `output/playwright/`.

## Existing validation limits

There is no configured `npm test` runner. The behavior above was checked with Playwright CLI against the built preview; the retained CRA-era test file is not a claim of a passing unit-test suite.

The repository-wide Prettier command reports pre-existing formatting debt in untouched legacy files. Only changed files were formatted in this refresh. Device-dependent WebGL performance/deprecation warnings may still appear, while the checked flows have no JavaScript page errors.

The optional Shaders dependency produces a 304.75 kB gzip chunk, which triggers Vite's existing chunk-size warning. It is dynamically loaded only for eligible, focused, visible contact views; it is absent from the initial module preloads. Reduced-motion, touch, unsupported WebGPU, and forced-color paths keep the complete static content. The waterfall scene chunk is 62.72 kB gzip, with the shared Three.js vendor chunk at 196.51 kB gzip in this build. These are bundle measurements, not device performance claims.

## Deployment target

The existing Vercel project is `howie`, connected to `Howie315/portfolio-howie2`, branch `main`, using Vite, Node.js 24, `npm run build`, and output directory `dist`.
