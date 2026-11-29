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

Clash Display carries the name and section headings; Cabinet Grotesk carries readable copy; a restrained monospace face labels dates and materials. A wide scenic frame follows the name. Its lower left holds Howie's role, engineering focus, and actions; the focal waterfall stays in the center. Supporting case studies alternate screenshot and contribution panels. A dark teal contact panel closes the page.

The memorable element is the luminous waterfall between the detailed stone figures in the supplied model. The landscape connects the owner's manga interest to the portfolio without turning navigation into a game. Camera parallax, flowing ribbons, cellular water highlights, spray, and mist give the scene depth. The name and career information stay selectable and independent of rendering.

The initial generic interface sculpture was replaced to follow the user's explicit anime-waterfall reference. Monumental silhouettes and a turquoise current establish the character; additional decoration stays confined to the landscape and contact background.

## References and inspection evidence

- [Stylized Components](https://stylized.cortiz.dev/): a Luna agent visually inspected its live Waterfall carousel, labeled **The Valley of the End**. Opposing stone figures frame turquoise ribbon falls; the site describes crest foam, spray, light shafts, and weather. The framed composition and contrast informed the animation and lighting of the adapted model. The reference's waterfall demo link currently leads to the separate `/water` example; `/waterfall` was unavailable during inspection.
- [Stylized Components repository](https://github.com/cortiz2894/stylized-components): the complete GitHub API tree at `1cece0a296b29299d1380c34feb5c158b2f04500` was inspected without truncation. It contains the public water playground, shaders, and MIT license, but not the published carousel's waterfall scene or statue assets. The pool shader adapts the documented F1-minus-smooth-F1 technique, evaluating both distances in one neighborhood. The user subsequently supplied the matching CC BY 4.0 model by JMARTZ504; its existing water meshes now use local waterfall/spray shaders.
- The published [water fragment shader](https://github.com/cortiz2894/stylized-components/blob/main/src/components/waterFloor/shaders/fragment.ts) uses animated cells, noise distortion, a three-stop color ramp, and event-driven ripple rings. The [depth-intersection shader](https://github.com/cortiz2894/stylized-components/blob/main/src/components/waterFloor/components/WaterDepthIntersection/shaders/fragment.ts) reconstructs view depth to draw contact foam. The [volumetric-light shader](https://github.com/cortiz2894/stylized-components/blob/main/src/components/volumetricLight/glsl/volumetricLight.ts) radially samples a downscaled light mask. These are source observations, not claims that this portfolio reproduces all those passes.
- [Lusion — My Little Storybook](https://lusion.co/projects/my_little_story_book/): its primary case study describes combining handmade 3D assets with drawn artwork. This supports the mixture of a real WebGL scene with model-rendered still fallbacks. The case study was text-inspected, rather than claimed as a live visual verification.
- The seven open-source portfolio references in [portfolio-design-research.md](portfolio-design-research.md) informed the conventional recruiter path alongside the scene. The user-selected waterfall direction supersedes that document's earlier paper/coral and interface-sculpture recommendations.

## Composition and lifecycle

- `src/quarks/valley.ts` owns lighting palette tokens and scalar mood/motion contracts. Object and component contracts use interfaces.
- `PortfolioHero` owns selected lighting/weather, visibility, and pause state. `ValleyControls` presents native buttons; `ValleyFallback` supplies desktop and portrait WebP stills of the same model.
- `WaterfallValley` owns one R3F renderer. `ValleyScene` owns camera framing and lighting; `ValleyModel` clones and prepares the supplied GLB without changing its cached resources; `ValleyWater` animates its authored water surfaces and owns the spray and mist shaders.
- The heavy scene is lazy-loaded after intersection and a WebGL capability check. Reduced motion and unavailable WebGL use the stills without loading the 3D bundle or GLB.
- Animation uses bounded elapsed time, stops offscreen or in hidden tabs, and can be paused. Pointer camera movement is limited to fine hover pointers. Camera framing accounts for portrait containers.
- Custom geometry, materials, and data textures have explicit ownership and disposal. R3F owns declarative resources and the render loop.
- `ValleyPostProcessing` owns the R3F render pass: a half-resolution linear droplet field refracts a sampleable scene target, and lighting changes composite a frozen outgoing frame with the live incoming scene across a noisy cinder front. DOM text and controls remain outside these passes. The final pass applies display tone/color conversion once.
- The contact cursor trail uses the requested six-node `shaders/react` graph in a separate lazy module. Capability, pointer, motion/transparency, forced-color, focus, visibility, and intersection gates keep it off unsupported paths and stop it offscreen.
- The screenshot dialog opens synchronously. Ref cleanup does not call `close()`, avoiding queued close events during React's development ref replay. Native Escape behavior and focus restoration remain available.

## Verification limits

Browser checks establish rendered behavior and responsive layouts, not a frame-rate guarantee on physical phones. Screen-reader testing and physical mobile GPU profiling were not performed. The separate Vercel Optimize audit was skipped at the user's request; no metric-based cost or Core Web Vitals improvement is claimed.
