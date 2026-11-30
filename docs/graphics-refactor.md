# Graphics lifecycle cleanup

November 29, 2026.

## Mobile project galleries

The galleries previously required `(hover: hover) and (pointer: fine)` before loading their WebGL views. An iPhone 16 Pro profile reported WebGL2 support but mounted zero project canvases. Project eligibility now depends on visibility, motion preference, graphics support, and renderer health. Tapping thumbnails drives the existing cinder transitions; mouse movement remains the input for hover tilt. The canvas does not intercept touch scrolling or the screenshot button.

## Shared responsibilities

- `useDocumentVisibility` uses React's external-store API and shares one document visibility listener between subscribers.
- `useInViewport` owns intersection observation and its scroll/resize fallback, with per-consumer margins and thresholds.
- `useWebGLSupport` defers probing until eligible and retains an explicit unchecked/supported/unsupported status.
- Project galleries unmount offscreen. The globe and background retain their scene once requested and pause when inactive. Reduced motion and context loss retain the existing static artwork paths.
- Contact status messages use an exhaustive `satisfies Record<CopyStatus, string>` lookup. Object contracts remain interfaces; status alternatives remain type aliases.

These hooks remove duplicate browser synchronization from the components without creating another visual component hierarchy. Heavy renderers remain lazy imports.

## Dependency and transition decisions

[Effect 4.1.7](https://effect.website/docs/v4/getting-started/creating-effects) is installed from npm's stable `latest` tag at the user's request. The shared `useClipboard` hook uses `tryPromise` and `match` to turn browser failures into explicit copied/failed status values, replacing duplicate contact-dialog and footer workflows. It imports `effect/Effect` directly; the existing browser subscriptions and R3F loaders retain their focused hooks. Clipboard execution begins in the click handler, preserving the user gesture required by browsers. No retry, global runtime provider, or service layer is added for this small operation.

The [React ViewTransition API](https://react.dev/reference/react/ViewTransition) was reviewed using the requested skill's audit order:

| Interaction                         | Existing owner                            | Decision                                                                                 |
| ----------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------- |
| Section anchors                     | Browser scrolling                         | No route transition.                                                                     |
| Project screenshot selection        | Three.js shader uniforms                  | Retain the actual canvas transition.                                                     |
| Full screenshot and contact dialogs | Native dialog top layer                   | Preserve synchronous opening, focus restoration, and Escape handling.                    |
| Lazy graphics reveals               | Explicit renderer-ready state and opacity | Preserve first-frame readiness; a resolved import alone does not mean the GPU has drawn. |
| Resume links                        | Separate static HTML/PDF documents        | No React route boundary.                                                                 |

No new DOM view-transition boundary is needed for this cleanup. A browser snapshot transition would add a second animation owner without simplifying the shader lifecycle.

## Enforced code style

Functions use `const` arrows, with `export const` for named exports and the existing default-export contracts retained for components. React error-boundary class methods remain methods. Nested ternaries are replaced with explicit scene-status branches, color lookups, and a shared pixel-ratio helper that preserves each renderer's desktop/mobile budget. Prettier owns layout and spacing.

The ast-grep rules cover TypeScript, TSX, and JavaScript source, scripts, and tests. Six rule-fixture suites verify accepted arrows/single conditionals and rejected declarations/function expressions/nested conditionals. `npm run check` includes formatting, the source scan, rule fixtures, type checking, the production build, and browser tests.

The production entry JavaScript measures 102.93 kB gzip after Effect, the style cleanup, and the Context7 reviews, compared with 93.22 kB before these changes (about 9.7 kB added). Graphics modules remain lazy. The existing optional Shaders chunk warning remains.

## Verification

### Context7 review

The Context7 MCP skill was applied through its public MCP endpoint, resolving each library before querying its documentation. The selected primary documentation sources were:

| Context7 library              | Requested version | Documentation served                             | Applied guidance                                                                                                                            |
| ----------------------------- | ----------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `/reactjs/react.dev`          | 19.3.1            | Current official docs; exact version not indexed | `useMediaQuery` and `useDocumentFocus` read external snapshots through `useSyncExternalStore`; WebGPU eligibility is derived during render. |
| `/pmndrs/react-three-fiber`   | 9.8.2             | Version 9.8.2                                    | Preserve demand rendering, explicit invalidation, and ownership of cached loader textures.                                                  |
| `/websites/effect_website_v4` | 4.1.7             | Current v4 docs; exact patch not indexed         | `tryPromise` captures synchronous throws and promise rejection; `match` recovers expected clipboard failures before `runPromise`.           |

The React guidance is documented in [external-store subscriptions](https://react.dev/reference/react/useSyncExternalStore). The graphics guidance is in [R3F on-demand rendering](https://r3f.docs.pmnd.rs/advanced/scaling-performance); the async boundary is supported by [Effect's API reference](https://effect.website/docs/v4/api/effect/Effect). GPU frame callbacks retain refs and Three.js mutations rather than introducing React state updates or an Effect runtime per frame.

The WebGPU lifecycle regression now changes the focus snapshot together with its blur/focus notifications. Headless Chromium retains virtual focus across tabs, so this verifies subscription behavior without claiming a physical operating-system focus test.

### Renderer resource and callback review

A subsequent Context7 pass resolved React, React Three Fiber, and Effect before requesting scoped documentation on custom callback hooks, render-loop mutations, and synchronous resource finalization. R3F 9.8.2 documentation was available; React 19.3.1 and Effect 4.1.7 again used current official documentation where the exact patch was not indexed.

- `useFirstFrame` centralizes the project/globe first-frame guard and deferred readiness notification. Each renderer retains its own ref, and the callback identity is stable. This follows [React's custom-hook guidance](https://react.dev/reference/react/useCallback#optimizing-a-custom-hook).
- `withDisposable` uses Effect's `acquireUseRelease` for synchronous temporary resources. The project-lighting bake brackets the room and PMREM generator separately, so generator acquisition, baking, or disposal failures still release the successfully acquired outer room. The returned environment render target remains owned by the React scene lifecycle and is disposed on unmount. Shared loader textures are not included in these temporary scopes.
- The clipboard hook returns stable `copy` and `reset` callbacks. Its state remains independent for each contact action.
- Frame-by-frame motion retains ref mutation and delta-based R3F callbacks, following [R3F's performance guidance](https://r3f.docs.pmnd.rs/advanced/pitfalls). Effect executes at operation/resource boundaries.

The resource regression checks successful baking and failures during generator acquisition, baking, and disposal, including release order and retention of the returned texture. Existing browser checks exercise the actual project renderers, queued transitions, idle behavior, context loss, and globe readiness.

The maintained touch regression checks both project renderers on a coarse pointer at DPR 3: tap-triggered shader progress, completion, idle draw count, full-image dialogs, document hide/restore, and runtime reduced motion. The desktop checks retain queued transitions, hover invalidation, context-loss fallback, and globe pause/resume. WebKit iPhone emulation also checks both rendered galleries and touch dialogs. Browser emulation is not a physical iPhone performance measurement.
