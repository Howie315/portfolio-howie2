# 3D Portfolio Design Research

**Research date:** November 29, 2026

**Scope:** Open-source JavaScript portfolios that use Three.js, React Three Fiber, or a supporting 3D visual. Popularity counts are volatile and are omitted from this design note. The GitHub repositories below were selected for their visibility, source availability, and useful design contrasts.

## Reference set

| Reference                                                                                                                                                                               | What is visible in the project/source                                                                                                                                                  | Design lesson for this portfolio                                                                                                                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Bruno Simon — folio-2019](https://github.com/brunosimon/folio-2019) · [2019 live site](https://2019.bruno-simon.com/)                                                                  | Custom Three.js scene where the visitor drives a small car through a navigable world; project and contact content are embedded in the environment.                                     | World-building can create a memorable identity. Keep a conventional content path alongside it so a recruiter can reach work and contact without learning controls.                                                            |
| [Bruno Simon — folio-2025](https://github.com/brunosimon/folio-2025) · [live site](https://bruno-simon.com/)                                                                            | A newer, technically ambitious Three.js/WebGPU portfolio. Its source includes HTML-based information and contact UI alongside the scene, plus substantial model and texture resources. | Use the canvas for atmosphere and craft; keep essential text, links, and forms in the document. Heavy scenes need deliberate loading and fallback choices.                                                                    |
| [Hamish Williams — portfolio](https://github.com/HamishMW/portfolio)                                                                                                                    | Personal portfolio built with React and Three.js, a prominent immersive 3D identity.                                                                                                   | Strong proof that a distinct world can be the visual signature. A recruiter-oriented version should make the person’s name, role, and next action readable immediately.                                                       |
| [Adrian Hajdin / JavaScript Mastery — project_3D_developer_portfolio](https://github.com/adrianhajdin/project_3D_developer_portfolio) · [demo](https://threejscc-portfolio.vercel.app/) | README and source describe About/Work/Contact navigation; a 3D desktop hero, experience, 3D skills, projects, testimonials, and a 3D Earth in the contact section.                     | This is a useful bridge between a conventional portfolio and Three.js: familiar sections make the content legible while 3D decorates key moments. Its tutorial sample content should not be copied into a personal portfolio. |
| [Adrian Hajdin / JavaScript Mastery — threejs-portfolio](https://github.com/adrianhajdin/threejs-portfolio) · [demo](https://threejscc-portfolio.vercel.app/)                           | React, Three.js, React Three Fiber/Drei and Tailwind implementation, with a 3D hero and conventional portfolio UI.                                                                     | Keep UI controls and copy in DOM components rather than relying on 3D objects as the only controls.                                                                                                                           |
| [Craftzdog — craftzdog-homepage](https://github.com/craftzdog/craftzdog-homepage) · [live site](https://www.craftz.dog/)                                                                | Next.js homepage combining a personal, editorial content structure with a Three.js 3D character; the README identifies Chakra UI as its accessible component library.                  | 3D can make a text-first homepage personal without hiding navigation or work. Favor a distinctive original visual rather than imitating the voxel character.                                                                  |
| [Wawa Sensei — r3f-portfolio-final](https://github.com/wass08/r3f-portfolio-final)                                                                                                      | React Three Fiber portfolio by a developer who teaches R3F; the source is available, though its popularity is much smaller than the examples above.                                    | A useful specialist reference for scene composition and R3F conventions; treat as a craft reference rather than a recruiter-flow benchmark.                                                                                   |

## Observed patterns

These points describe the cited repositories and their source, not universal rules:

- Several popular examples make a 3D world or 3D desk the signature first impression (Bruno Simon, Hamish Williams, Adrian Hajdin).
- Adrian Hajdin’s project explicitly exposes familiar About, Work, and Contact destinations and pairs the 3D assets with ordinary content sections.
- Craftzdog’s README describes a Next.js/Chakra/Three.js/Framer Motion stack; it pairs personal expression with a normal homepage structure.
- Bruno Simon’s 2025 repository links the public site and has source HTML for overlay content, social/contact elements, and explanatory material. The source also includes large 3D resources and preload hints.
- All examples have their own distinctive visual language and assets. This note treats them as research references, not starter kits for copying their art or personal branding.

## Design choices by audience task

The following maps the recruiter’s likely task to a design decision. These are recommendations for this portfolio, not observed facts about the reference sites.

| Visitor task                        | Interface response                                                                    | Why it helps                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Identify who this is                | Show name and role in the primary heading; place location and current role nearby.    | Recruiters often scan a portfolio quickly and may arrive from a résumé or profile link.      |
| Decide whether the work is relevant | State the engineering focus in plain language in the hero.                            | The visitor should not need to infer the role from a 3D scene or technology badges.          |
| Find evidence                       | Link directly to selected case studies from the hero and navigation.                  | A direct route reduces effort and puts project proof near the top of the visit.              |
| Understand contribution             | Label Howie’s contribution separately from project summary and stack.                 | This distinguishes individual work from team or product context.                             |
| Check experience                    | Present roles in chronological order with dates, role, company, and readable bullets. | A familiar timeline is fast to scan and works without animation.                             |
| Make contact                        | Keep a visible contact route in navigation, at the end of the page, and in the hero.  | The next step remains easy to find after reading or skipping sections.                       |
| Explore the visual craft            | Integrate a new R3F interface sculpture into the main hero.                           | Visitors can see real 3D craft immediately while the page remains readable and navigable.    |
| Browse on mobile                    | Use stacked content, touch-safe controls, and a reduced-cost or static visual.        | WebGL scenes and hover-only affordances are less reliable on phones and lower-power devices. |

## Reference notes and tradeoffs

### Immersive driveable world

**Observed:** Bruno Simon’s 2019 folio puts movement through a miniature world at the center of the experience. Scene objects and locations act as content landmarks.

**Recommendation:** Borrow the feeling of play and spatial depth only where it supports the story. Keep a normal navigation and a linear project list visible so the visitor is never required to discover hotspots.

**Tradeoff:** A full-scene world is memorable, but it asks more of the visitor, the device, and the network. It can make the first meaningful project slower to reach.

### 3D objects paired with editorial UI

**Observed:** Adrian Hajdin’s sample and Craftzdog’s homepage retain familiar interface sections while adding 3D models to hero or supporting areas.

**Recommendation:** Use Howie’s layered interface illustration as an expressive composition, then keep projects, experience, and contact in conventional DOM sections.

**Tradeoff:** A DOM-based hero is less technically spectacular than a large WebGL object, but it is easier to keep crisp, responsive, selectable, and stable during loading.

### Personal identity and character

**Observed:** Craftzdog uses a character as a distinctive personal signature rather than turning the whole homepage into a game.

**Recommendation:** Build a new visual language around paper, ink, coral, interface artifacts, and Howie’s own project images. Avoid borrowing the dog, its pose, or other recognizable visual assets.

**Tradeoff:** Original visual work takes care, but it avoids looking like a reskinned tutorial and makes the portfolio more specific to the person presenting it.

### A conventional section sequence

**Observed:** The Adrian Hajdin README describes a conventional set of experience, work, testimonials, and contact sections, with navigation labels for About, Work, and Contact.

**Recommendation:** Preserve this predictability and make each section a semantic anchor. Put selected work immediately after the hero because evidence of product engineering is the primary recruiter task.

**Tradeoff:** A linear page is less exploratory than a world map, but it supports scanning, direct links, browser find, and assistive technology.

### Main-page 3D sculpture

**Observed:** R3F portfolio examples use modeled objects and environments as memorable visual signatures. Hamish Williams and JavaScript Mastery's project demonstrate that a WebGL centerpiece can coexist with ordinary page content and navigation.

**Recommendation:** Remove the old studio mode and build a new, original R3F interface sculpture into the main page. Frame it as a composed landscape: a clear focal object, readable depth layers, and enough breathing room for the hero copy and actions. Keep the sculpture decorative; retain semantic HTML for identity, navigation, projects, and contact.

**Tradeoff:** Showing real geometry in the first screen adds WebGL cost and failure modes. Lazy-load the scene, cap pixel ratio, honor reduced motion and low-capability preferences, and keep a stable CSS/DOM fallback visible if WebGL cannot start.

## Recommendations for Howie’s portfolio

These are design recommendations drawn from the reference review and the stated recruiter audience:

1. **Paper, ink, coral.** Use a warm ivory paper field, near-black ink for high-contrast text, and coral as a restrained action/highlight color. This differentiates the interface from the many dark, neon WebGL examples while feeling deliberate and editorial.
2. **Recruiter-first hero.** Put Howie’s name, frontend engineering role, location/current role context, one sentence on the kind of work he does, and direct Work/Contact actions in the first screen. A visitor should understand the profile before interacting with any visual.
3. **Engineered layered interface hero.** Use CSS-rendered interface cards, depth, shadows, and restrained pointer response to communicate product UI craft. Keep it illustrative and aria-hidden; do not imply it is a real product screenshot or a playable 3D object.
4. **Selected-work case studies.** Give each project a clear title, problem/context, Howie’s contribution, outcome/impact where known, technology, and available demo/source links. Use real screenshots as evidence; avoid floating logo clouds as a substitute for outcomes.
5. **Linear, semantic content.** Keep Experience, About, Work, and Contact in a predictable vertical reading order with named anchor links. Preserve a skip link, meaningful headings, keyboard focus, and selectable text.
6. **New main-page R3F sculpture.** Retire the old studio rather than preserving its mode or interactions. Create an original interface-inspired object/scene with deliberate landscape framing and let it support, not replace, the recruiter-first copy and actions. Keep the composition legible without WebGL or pointer input.
7. **Be explicit about project evidence.** Use factual language for employers, responsibilities, and achievements. Don’t invent metrics or claim a project is publicly available when its link is not.

## Assets and licensing

- Do not copy another portfolio’s models, screenshots, source implementation, fonts, personal copy, or branding into this site. Recreate design patterns with original HTML/CSS and Howie’s own project media.
- Craftzdog’s repository README permits forking the source with conditions, but its license specifically states the 3D voxel dog asset may not be reused; it also requires attribution when forking the homepage. This project should not reuse that asset.
- Bruno Simon’s repositories are references for interaction and source architecture only. Check the exact license and asset provenance before using any third-party resource; an open-source code license does not automatically grant rights to every model, texture, sound, or font in a repository.
- Use project screenshots already owned or authorized for portfolio display. If any project includes client, patient, financial, or other sensitive information, use sanitized imagery.

## Performance, accessibility, and review checks

The following are recommended validation points, not claims that every cited repository satisfies them:

- Keep critical text and primary navigation rendered as HTML before the WebGL scene loads.
- Offer a stable fallback when WebGL initialization fails; do not block page content behind a canvas loader.
- Honor `prefers-reduced-motion`; stop decorative animation when the hero is off screen or the tab is hidden.
- Ensure every control works by keyboard and touch, provide visible focus, and avoid pointer-only interactions.
- Keep the scene decorative to assistive technology when it adds no information; do not hide meaningful labels or actions inside an aria-hidden canvas/element tree.
- Limit device pixel ratio and scene complexity on mobile/low-capability devices. Lazy-load the scene and avoid continuous rendering when nothing changes.
- For mostly static R3F scenes, prefer `frameloop="demand"` and invalidate after interaction; use a continuous loop only while visible animation needs it. Keep `useFrame` work small, mutate Three.js objects directly, and never call React state setters per frame. R3F documents automatic callback cleanup on unmount and `Suspense`-based loader fallback behavior ([hooks](https://r3f.docs.pmnd.rs/api/hooks), [performance scaling](https://r3f.docs.pmnd.rs/advanced/scaling-performance)).
- Preserve artwork texture proportions, mark color textures with `SRGBColorSpace`, and dispose only resources the component owns; shared loader-cached assets must not be disposed by an individual consumer ([Texture](https://threejs.org/docs/pages/Texture.html), [disposal guide](https://threejs.org/manual/pages/how-to-dispose-of-objects.html), [color management](https://threejs.org/manual/en/color-management.html)).
- Use anime.js v4 scopes for hero animation lifecycle, gate animation via its reduced-motion media query support, and clean up pointer/scroll listeners and any custom animation frame loop on unmount ([scope media queries](https://animejs.com/documentation/scope/scope-parameters/mediaqueries), [scope lifecycle](https://animejs.com/documentation/scope), [onScroll](https://animejs.com/documentation/events/onscroll/)).
- Check the layout at narrow phone widths, 200% zoom, keyboard-only navigation, reduced motion, and with WebGL unavailable.
- Verify each résumé, project, contact, and social link, including new-tab behavior and meaningful link labels.
- Inspect actual project screenshots and text for accidental disclosure of private information before publishing.

## Source basis

Repository metadata, README content, and linked live demos were checked on the research date above. GitHub star and fork counts were intentionally left out because they change over time and are not needed to justify the design decisions.
