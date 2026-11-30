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

[Effect's current documentation](https://effect.website/docs/v4/getting-started/why-effect) describes typed errors, dependencies, resource management, and async workflows. This app's repeated code is browser subscriptions and renderer eligibility; its loaders already live in R3F/Three.js. Small React hooks remove the repetition without introducing an Effect runtime or wrapping the simple clipboard action. Effect can be reconsidered if a real API workflow introduces retries, cancellation, or coordinated failures.

The [React ViewTransition API](https://react.dev/reference/react/ViewTransition) was reviewed using the requested skill's audit order:

| Interaction                         | Existing owner                            | Decision                                                                                 |
| ----------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------- |
| Section anchors                     | Browser scrolling                         | No route transition.                                                                     |
| Project screenshot selection        | Three.js shader uniforms                  | Retain the actual canvas transition.                                                     |
| Full screenshot and contact dialogs | Native dialog top layer                   | Preserve synchronous opening, focus restoration, and Escape handling.                    |
| Lazy graphics reveals               | Explicit renderer-ready state and opacity | Preserve first-frame readiness; a resolved import alone does not mean the GPU has drawn. |
| Resume links                        | Separate static HTML/PDF documents        | No React route boundary.                                                                 |

No new DOM view-transition boundary is needed for this cleanup. A browser snapshot transition would add a second animation owner without simplifying the shader lifecycle.

## Verification

The maintained touch regression checks both project renderers on a coarse pointer at DPR 3: tap-triggered shader progress, completion, idle draw count, full-image dialogs, document hide/restore, and runtime reduced motion. The desktop checks retain queued transitions, hover invalidation, context-loss fallback, and globe pause/resume. WebKit iPhone emulation also checks both rendered galleries and touch dialogs. Browser emulation is not a physical iPhone performance measurement.
