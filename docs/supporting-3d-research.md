# Supporting 3D sections

The subsequent Luna-assisted comparison and material/depth polish are recorded in [round two](supporting-3d-research-round-two.md).

The portfolio keeps its Valley scene and concise recruiter copy. Supporting work uses an object showcase (Lane C): physical screen frames, restrained pointer depth, and normal HTML actions. Experience retains the requested particle globe; portrait and contact retain their existing WebGPU effects.

## References inspected

- [PMNDRS Image Gallery](https://pmndrs.github.io/examples/image-gallery/), [source](https://github.com/pmndrs/examples/blob/main/examples/image-gallery/src/App.tsx): visually inspected the live angled frames, central focal image, and reflective grounding. Borrowed spatial hierarchy and gentle camera response. Howie's screenshots stay contained; the reference's animated image cropping and gallery navigation are not used.
- [PMNDRS Monitors](https://pmndrs.github.io/examples/monitors/), [source](https://github.com/pmndrs/examples/blob/main/examples/monitors/src/App.tsx): inspected the live arrangement and source for monitor geometry, localized lighting, and restrained camera damping. The reference's strong bloom/depth blur would obscure UI evidence here, so the project screens retain sharp text and use a procedural soft shadow instead.
- [14islands r3f-scroll-rig](https://github.com/14islands/r3f-scroll-rig): source review informed keeping real DOM images and progressively enhancing them with WebGL. Its shared-canvas architecture is useful for large galleries; this portfolio retains its existing visibility-gated renderers and native scrolling. The linked Codrops lens demo returned a Cloudflare 403, so no visual verification of that demo is claimed.
- [Marco Ayuste's portfolio case study](https://marcoayuste.com/projects/personal-site): text-inspected the author's explanation of a continuous environment behind readable HTML, static fallbacks, and bounded GPU work. It reinforces the existing Valley direction; no assets, interface, or copy were borrowed.

## Implementation direction

Ink `#17343f`, bezel `#0e252e`, mist `#e9f0f3`, edge `#668a94`, mint `#b8e5dc`, and shadow `#163d49` live in `src/quarks/showcase.ts`. JymBois uses a beveled phone; Sizzle uses a floating browser display. Two smaller screenshot panels establish depth behind the selected screen. Existing thumbnail buttons and original-image dialogs remain authoritative.

The existing React 19.3.1, R3F 9.8.2, Three.js r184/WebGL, and Shaders 4.0.7 stack is retained, with no added dependency or model download. The installed packages declare MIT licenses. Procedural device geometry and the local cinder shader are original implementations inspired by the references.

The screen transition freezes the outgoing source texture, reveals the incoming source texture through a pixel-distance ember front, and masks porous char rather than cross-fading. Noise is baked once into a 128×128 linear texture. These are still screenshots inside a small device scene, so a second full-scene buffer/scissored 0.75 renderer is unnecessary. A 1.5-second transition queues only the latest pending choice. Demand rendering continues during the wipe, entrance, or pointer settling and then stops.

The particle globe has 3,600 core points and 1,300 orbital points, a neutral luminous center, mint orbital accents, and a gentle pointer tilt. Its SVG stays visible until the actual WebGL frame renders. Reduced motion restores the SVG; Pause and viewport/document gates stop rotation. No geographic or customer claims are implied.

## Build order and budgets

1. Preserve semantic images, thumbnail buttons, full-size dialogs, and static artwork.
2. Add the device geometry, soft shadow, and subtle pointer presentation.
3. Add the queued cinder transition and refine the globe's ready handoff.
4. Verify the portrait ripple and exact six-node contact trail without changing their graphs.
5. Check browser rendering, rapid selections, idle/offscreen behavior, focus restoration, resizing, and fallback paths before deployment.

Each device stage uses fewer than 20 meshes, no shadow map or bloom pass, DPR capped at 1.25, and a demand loop. Project WebGL stays off touch/reduced-motion paths and unmounts outside view. The globe uses one point draw and its existing DPR cap; it stops rendering offscreen. WebGPU portrait/contact modules remain lazy and gated by pointer, preferences, capability, visibility, focus, and intersection. These are implementation budgets, not claims of measured physical-phone frame rates.
