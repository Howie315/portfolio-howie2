# Anime valley portfolio

## Audience and purpose

Howie Nguyen's portfolio introduces his frontend product engineering and internal AI tooling work to recruiters and prospective employers. The signature is an animated adaptation of the user-supplied Valley Of The End model; project evidence, experience, résumé, and contact remain ordinary HTML.

## Art direction

- Cloud: `#e9edfb`, the surrounding page field.
- Ink: `#182344`, body and display text.
- Cobalt: `#263a9b`, navigation and project actions.
- Stone: `#304949`, the canyon's shaded formations.
- Current: `#53c9b7`, the river and falling water.
- Foam: `#daf0e8`, water highlights and the hero action.

Clash Display carries the name and section headings; Cabinet Grotesk carries readable copy; a restrained monospace face labels dates and materials. A single fixed landscape fills the viewport behind the entire website. The hero's lower left holds Howie's role, engineering focus, and actions; the focal waterfall stays in the center. Translucent cloud-colored content panels preserve readable career information while exposing the landscape between sections. Supporting case studies alternate screenshot and contribution panels. A dark teal contact panel closes the page.

The memorable element is the luminous waterfall between the detailed stone figures in the supplied model. The landscape connects the owner's manga interest to the portfolio without turning navigation into a game. Camera parallax, flowing ribbons, cellular water highlights, spray, and mist give the scene depth. The name and career information stay selectable and independent of rendering.

The initial generic interface sculpture was replaced to follow the user's explicit anime-waterfall reference. Monumental silhouettes and a turquoise current establish the character. Project screens use restrained physical frames and a brief cinder changeover; the experience section adds a particle sphere representing connected systems, and the portrait has a subtle pointer ripple on eligible devices.

## References and inspection evidence

- [Stylized Components](https://stylized.cortiz.dev/): a Luna agent visually inspected its live Waterfall carousel, labeled **The Valley of the End**. Opposing stone figures frame turquoise ribbon falls; the site describes crest foam, spray, light shafts, and weather. The framed composition and contrast informed the animation and lighting of the adapted model. The reference's waterfall demo link currently leads to the separate `/water` example; `/waterfall` was unavailable during inspection.
- [Stylized Components repository](https://github.com/cortiz2894/stylized-components): the complete GitHub API tree at `1cece0a296b29299d1380c34feb5c158b2f04500` was inspected without truncation. It contains the public water playground, shaders, and MIT license, but not the published carousel's waterfall scene or statue assets. The pool shader adapts the documented F1-minus-smooth-F1 technique, evaluating both distances in one neighborhood. The user subsequently supplied the matching CC BY 4.0 model by JMARTZ504; its existing water meshes now use local waterfall/spray shaders.
- The published [water fragment shader](https://github.com/cortiz2894/stylized-components/blob/main/src/components/waterFloor/shaders/fragment.ts) uses animated cells, noise distortion, a three-stop color ramp, and event-driven ripple rings. The [depth-intersection shader](https://github.com/cortiz2894/stylized-components/blob/main/src/components/waterFloor/components/WaterDepthIntersection/shaders/fragment.ts) reconstructs view depth to draw contact foam. The [volumetric-light shader](https://github.com/cortiz2894/stylized-components/blob/main/src/components/volumetricLight/glsl/volumetricLight.ts) radially samples a downscaled light mask. These are source observations, not claims that this portfolio reproduces all those passes.
- [Lusion — My Little Storybook](https://lusion.co/projects/my_little_story_book/): its primary case study describes combining handmade 3D assets with drawn artwork. This supports the mixture of a real WebGL scene with model-rendered still fallbacks. The case study was text-inspected, rather than claimed as a live visual verification.
- The seven open-source portfolio references in [portfolio-design-research.md](portfolio-design-research.md) informed the conventional recruiter path alongside the scene. The user-selected waterfall direction supersedes that document's earlier paper/coral and interface-sculpture recommendations.

## Composition and lifecycle

- `src/quarks/valley.ts` owns lighting palette tokens and scalar mood/motion contracts. Object and component contracts use interfaces.
- `PortfolioEnvironment` owns the single page-level landscape, selected lighting/weather, document visibility, and pause state. A persistent collapsible Scene controls panel contains native `ValleyControls` buttons. `PortfolioHero` owns only semantic introduction content and its Anime.js entrance. `ValleyFallback` supplies desktop and portrait WebP stills of the same model.
- `WaterfallValley` owns one R3F renderer. `ValleyScene` owns camera framing and lighting; `ValleyModel` clones and prepares the supplied GLB without changing its cached resources; `ValleyWater` animates its authored water surfaces and owns the spray and mist shaders.
- Rain starts enabled and the collapsed controls report `Rain · Live`. `ValleyRain` projects world-space drop trajectories into soft, tapered motion-blur quads. Seeded depth, fall speed, exposure, and opacity distinguish near streaks from distant rainfall; an integrated shared breeze guides lateral motion. Its volume refits on resize or a large camera move, preserving parallax during smaller camera drift. Fixed-capacity instanced buffers draw 1,800 drops and up to 630 splash droplets on desktop, or 800 and 270 on phones, in two draw calls. The splash heights are sampled once from a private clone of the supplied water mesh, retaining the loader's geometry/textures. Splash arcs and pool rings share GLSL impact positions and a weather clock. Actual material uniforms are updated through refs each frame so declarative uniform copying cannot freeze the particles. Clear hides both particle batches and disables the impact-ring branch; Pause and document visibility hold every weather clock.
- The background scene is lazy-loaded after a WebGL capability check. Reduced motion and unavailable WebGL use the stills without loading the 3D bundle or GLB.
- Background animation uses bounded elapsed time and continues through every page section. It stops in hidden tabs and can be paused. Global passive pointer/scroll listeners guide a small camera drift; pointer movement is limited to fine hover pointers. Camera framing accounts for portrait containers. Desktop DPR is capped at 1.25 and mobile DPR at 1.
- Custom geometry, materials, and data textures have explicit ownership and disposal. R3F owns declarative resources and the render loop.
- `ValleyPostProcessing` owns the R3F render pass: a half-resolution linear droplet field refracts a sampleable scene target, and lighting changes composite a frozen outgoing frame with the live incoming scene across a noisy cinder front. Lens shaders live in `lensRainShaders.ts`; sparse runners and faint pinned beads keep the falling particles as the main rain cue. The clear path bypasses the field pass. DOM text and controls remain outside these passes. The final pass applies display tone/color conversion once.
- The contact cursor trail uses the requested six-node `shaders/react` graph in a separate lazy module. Capability, pointer, motion/transparency, forced-color, focus, visibility, and intersection gates keep it off unsupported paths and stop it offscreen.
- Project galleries retain real contained HTML images, thumbnail buttons, and full-size native dialogs. Visible desktop galleries progressively add a demand-rendered R3F screen: portrait dimensions for mobile screenshots, landscape dimensions for Sizzle. Pointer damping and a 1.05-second cinder transition invalidate only while changing; offscreen, touch, and reduced-motion paths keep static images. Shared loader textures remain cached; owned geometry/materials are released.
- `ConnectedGlobe` lazily loads its small particle scene when encountered. Its independent pause button and viewport/document gates stop rotation when idle or hidden. Reduced motion and WebGL failure retain an SVG globe. The sphere is decorative and makes no geographic or customer claims.
- `RippleMedia` retains the real portrait and adds the requested `ImageTexture` / `CursorRipples` graph only when WebGPU, fine pointer, visibility, focus, and accessibility preferences permit it. It unmounts offscreen; the shader appears only after ready. Intensity is deliberately subtle to preserve the portrait.
- The screenshot dialog opens synchronously. Ref cleanup does not call `close()`, avoiding queued close events during React's development ref replay. Native Escape behavior and focus restoration remain available.

## Verification limits

Browser checks establish rendered behavior and responsive layouts, not a frame-rate guarantee on physical phones. Screen-reader testing and physical mobile GPU profiling were not performed. The separate Vercel Optimize audit was skipped at the user's request; no metric-based cost or Core Web Vitals improvement is claimed.
