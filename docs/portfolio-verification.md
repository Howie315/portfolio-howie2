# Portfolio refresh verification

Checked November 29, 2026. Scope and subsequent user corrections are recorded in `portfolio-refresh-spec.md`.

## Final design direction

The old room, interface sculpture, and procedural guardian scene have been removed. The single portfolio page now uses the user-supplied **Valley Of The End** GLB, credited to JMARTZ504 under CC BY 4.0, as a fixed animated environment behind the entire website. Its existing river and waterfall meshes receive animated materials, spray, and mist. Rain starts on: depth-tested falling streaks, pool-impact rings, an overcast palette, and refractive lens droplets. Persistent Scene controls expose daylight/dusk, a Rain toggle, and pause as HTML buttons; their collapsed summary identifies rainy or clear weather. Cinder transitions connect the lighting states. Anime.js owns the DOM entrance; R3F owns the landscape rendering. Readable content panels sit above it. Project galleries progressively add fitted 3D frames; experience adds a particle globe, the portrait a subtle WebGPU ripple, and contact the requested halftone cursor trail.

The prior optional-studio decision was superseded by the user's explicit request to remove it. A legacy `?view=studio` query now renders the main portfolio; it does not load an old room.

## Review

Luna agents inspected the live waterfall reference, checked its current public source tree, implemented scene and effect modules, researched licensed assets, and reviewed lifecycle and component contracts. Object models and props use interfaces; scalar alternatives remain type aliases. Shared quark palettes define scene colors. Custom geometry, materials, noise textures, and render targets have explicit cleanup; the GLTF loader cache retains shared model geometry. See `anime-valley-design.md` and `valley-assets.md` for provenance and design decisions.

## Validation

- TypeScript 7.0.2 checks and a Vite production build pass with React/React DOM 19.3.1 and React Three Fiber 9.8.2. The production build was also run under Node.js 24, the Vercel runtime.
- `npm audit` reports zero vulnerabilities.
- The R3F scene and all custom shaders compile and render in Chromium. Desktop and portrait stills of the same model supply loading/failure and reduced-motion artwork.
- The user-supplied GLB was reduced from 9,205,084 to 3,217,248 bytes with texture resizing and WebP encoding. glTF validation reports no errors or warnings. The model's CC BY 4.0 credit is visible and its attribution route returns HTTP 200.
- Rendered canvas pixels change while the waterfall runs and stay identical after Pause. The wet lens also holds its pixels when paused; switching rain off changes the rendered image.
- Falling rain and larger lens beads were visually inspected at desktop and phone aspect ratios, including dusk. Rain starts selected, stays active after leaving the hero, and survives resizing and repeated toggles. With animation paused, clear and rain frames differ; switching rain back on restores the exact frozen wet frame. Reduced-motion and unavailable-WebGL paths keep their still artwork without loading the weather renderer.
- The particle refinement uses world-space trajectories with depth-dependent motion blur and coherent wind, plus ballistic splash droplets at water-surface heights. Splash and ring shaders share impact coordinates and a weather clock. A WebGL probe confirms the actual pool, rain, and splash uniforms advance together, catching a declarative-uniform copy issue that whole-canvas pixel comparisons alone could miss. The live material refs now receive per-frame updates explicitly.
- Instrumented draws confirm two particle batches: 1,800 rain instances plus 630 splash instances on desktop, and 800 plus 270 on phones. Clear weather draws neither batch. The background's WebGL buffer allocation count remains 55 before and after 20 weather toggles and a desktop-to-phone resize. This is a buffer-allocation check, not a measurement of total GPU memory.
- A before/after frame-cadence sample used Chromium, WebGL2/ANGLE Direct3D11, an NVIDIA RTX 3070, a 1440×1000 viewport/drawing buffer, and DPR 1. After 90 warmup frames, 180 intervals measured 7.0 ms median and 7.1 ms P95 both before and after the particle refinement. These are browser animation-frame intervals on this desktop, not GPU execution timings or a physical-phone benchmark.
- Daylight/dusk controls work from the keyboard. The cinder composite renders the frozen outgoing scene and live incoming scene; no shader compilation or JavaScript errors were observed in the tested flows.
- The exact six-node cursor-trail graph passes the skill's verification script. The contact trail was visually inspected in a browser with an available WebGPU adapter, using screen blending at 0.64 opacity. Contact remains clickable above it. Forced colors and leaving the contact section unmount its canvas; touch uses the static background.
- All eight project images were individually decoded in the production preview. The résumé and model routes return HTTP 200.
- Browser layouts at widths 320, 390, 768, and 1440 have no horizontal overflow; scene controls stay inside the frame.
- The background has exactly one persistent canvas. Scrolling the hero out of view keeps its motion running, and rendered pixels continue changing while viewing projects. The page-level pause freezes it; hidden tabs switch it to demand rendering. Global passive pointer/scroll callbacks clean up on unmount.
- A fresh browser context with reduced motion renders the static visual, loads no R3F/Three scene resources, creates no canvas, and runs zero decorative animations.
- A fresh browser context with WebGL blocked renders the static visual with no page errors. Headline, work, résumé, and contact links remain HTML.
- No old studio links remain. The former query URL shows the current main page.
- Sizzle uses the full 1196×787 landscape screenshots with `object-fit: contain`; all four remain uncropped at desktop and phone widths. All eight thumbnails select their corresponding preview and full-size source image. Desktop frames fit the image orientation; touch keeps HTML previews.
- The particle globe's pause freezes its rendered interior and Play resumes rotation. The portrait ripple and contact trail render on a WebGPU-capable Chromium adapter, preserve their semantic content, and unmount when their regions leave view.
- The supporting showcase pass visually inspected the PMNDRS gallery/monitor demos and reviewed the primary sources listed in `supporting-3d-research.md`. Procedural phone/browser displays, angled preview panels, and soft shadows replace the flat device framing. An instrumented WebGL check confirms each project renderer stops drawing after its pointer/entrance/queued wipe settles; pointer movement restarts it. Rapid selection settles on the latest requested screen, and all eight native source-image/dialog/focus flows pass.
- Context-loss injection restores the project image and globe SVG immediately. Runtime reduced-motion changes also restore the globe artwork. Unsupported WebGPU does not import the portrait/contact shader modules. The six-node cursor-trail verification passes unchanged; a compatible Chromium WebGPU adapter was used for pointer sweeps over portrait and contact. No Shaders preview/data-domain requests or page errors were observed. Without JavaScript, the Vite page supplies its existing identity/contact/résumé `noscript` fallback; the complete interactive portfolio requires JavaScript.
- The screenshot viewer opens synchronously and uses a native modal with Escape closing and focus restoration. Its ref cleanup avoids queued close events during React's development ref replay. The mobile menu closes after navigation; email copying announces success.
- Both “Get in touch” controls open an on-page contact dialog instead of depending on a configured email app. Copying, clipboard-failure guidance, Gmail/email-app links, mobile sizing, initial focus, Tab containment, Escape closing, and focus restoration were checked in the built preview.
- The revised MCP/AWS experience bullet is kept in both `src/data/experience.ts` and `public/resume.html`.
- The content pass replaces generic slogans with specific work, limits each role to three bullets, removes repeated skills/captions, and uses the project data as the single source for project summaries. Rendered copy across the hero, work, experience, about, and contact sections falls from 637 to 410 whitespace-delimited words (about 36%); the printable résumé falls from 300 to 242. Existing facts and the 25%/18% Sizzle metrics are retained. The six experience bullets match between the site and résumé; no ATS score or invented achievement is claimed.
- Changed-file formatting and diff whitespace checks pass. Browser captures are in ignored `output/playwright/`.

## Existing validation limits

The earlier design work above was checked through Playwright CLI. The subsequent structure cleanup replaces the unused CRA/Jest scaffold with the maintained Playwright suite in `tests/portfolio.spec.mjs`. `npm run check` runs type checking, the production build, and browser tests; `npm test` starts its own production preview against an existing build. Tests cover eight source-image/caption/dialog/focus flows, contact copying, mobile menu/overflow, static graphics fallbacks, WebGPU lifecycle gates, queued project transitions, idle draws, and actual graphics-context loss. GPU-dependent tests explicitly skip when their required adapter is unavailable. These are browser interaction tests, not a unit-test suite or physical-phone benchmark.

Repository-wide Prettier and diff whitespace checks pass after removal of the unused earlier designs and animation JSON files. Device-dependent WebGL performance/deprecation warnings may still appear, while the checked flows have no JavaScript page errors.

The optional Shaders dependency produces a 303.34 kB gzip shared chunk, which triggers Vite's existing chunk-size warning. It is dynamically loaded only for eligible, focused, visible portrait/contact views; it is absent from the initial module preloads. Reduced-motion, touch, unsupported WebGPU, and forced-color paths keep the complete static content. The waterfall scene including rain is about 10 kB gzip, the shared R3F chunk is about 56.1 kB gzip, and the shared Three.js vendor chunk is about 197.2 kB gzip. These are bundle measurements, not device performance claims.

## Deployment target

The existing Vercel project is `howie`, connected to `Howie315/portfolio-howie2`, branch `main`, using Vite, Node.js 24, `npm run build`, and output directory `dist`.
