# Portfolio refresh scope

This records the user's requested work and subsequent clarifications in the current chat.

- Refresh the existing portfolio and its visuals so recruiters and prospective employers can understand Howie's work and experience.
- Tighten the portfolio and printable résumé copy without redesigning the site. Use plain language, remove repeated claims and technology lists, and preserve the existing facts, contribution boundaries, and recorded metrics.
- Continue the Valley of the End as one ongoing animated scene behind the whole website, including projects, experience, about, and contact.
- Make rain visibly fall through the Valley, rather than relying only on subtle lens refraction. Start with rain enabled and expose its current state in the persistent controls.
- Refine rain with the installed particle skills: natural variation and depth, actual falling motion, coherent wind, and splash particles grounded on the model's water surface. Keep lens beads secondary and retain the mobile/paused/reduced-motion behavior.
- Research popular open-source 3D JavaScript portfolios on GitHub. Use GPT-6 Luna sub-agents to research, design, plan, and implement the refresh.
- Apply Atomic Design, the anime.js 4 CSS 3D hero framework, React Three Fiber guidance, frontend-design, and Vercel React best practices.
- Replace the retired studio mode with a React Three Fiber adaptation of the user-supplied Valley Of The End GLB on the main page. Follow the user's specific anime-inspired Stylized Components Waterfall reference, while keeping career and project information easy to reach.
- Prefer interfaces for object data models and component props. Keep type aliases for unions, scalar alternatives, and tuples.
- Update React and audit the code against current official React/TypeScript documentation, making useful functionality and lifecycle improvements.
- Replace the previous Jira/Bitbucket/FSM bullet with the user's internal MCP integrations for Apptimize, ServiceNow, Microsoft Teams, and Splunk, used by developers and the team's AWS-hosted AI harness for code implementation and review. Keep the website and printable résumé synchronized.
- Use Matt Pocock's standards/spec review approach for the completed changes.
- Validate the result, push to GitHub `main`, and deploy the connected Vercel project to production.

The implementation started from `b020fceaa60b8a8f47a25243b21e80ab09dcb504`, the existing remote `main` at the start of the refresh. This is the comparison baseline for the final code review. The chat requirements above serve as the spec; there is no issue-tracker ticket for this task.

## Implementation decisions

- Keep the old `/?view=studio` mode and previous interface sculpture removed. Make the recruiter page the single main experience, with the supplied waterfall valley model as a persistent viewport-filling environment.
- Use a wide, cinematic scene with carved stone forms, animated ribbon falls, pool highlights, spray and mist. Pair it with the owner's project screenshots, readable career history, printable résumé, and working on-page contact options.
- Follow Atomic Design and React composition guidance: shared quark palettes, independent controls/fallback molecules, a semantic hero organism, and a scene composed from focused render modules.
- Apply the requested lens-raindrop, shader cursor-trail, and paper-cinder skills as bounded progressive enhancements; preserve normal navigation and reduced-motion fallbacks.
- Skip the separate Vercel Optimize audit, as explicitly selected by the user.
- Keep R3F and scene assets out of the critical initial JavaScript path where practical and respect reduced motion. The Valley intentionally keeps animating outside the hero, while hidden tabs and the global pause stop it. Supporting project, globe, and cursor effects stop or unmount offscreen. Provide a useful static visual if rendering or scene startup fails.
- Progressively enhance project screenshots with correctly fitted 3D frames and cinder transitions, experience with a paused-or-running particle globe, and the portrait with a subtle cursor ripple. Preserve real HTML images, native controls, and source screenshot inspection on touch and reduced-motion paths.
- Research supporting 3D showcases before refinement. Use procedural phone/browser displays with layered source previews, a queued cinder wipe, and a denser globe; retain the shorter copy, Valley environment, portrait ripple, and exact contact-trail graph.
- Make project screenshots inspectable at full size and fix modal focus behavior found during the audit.
- Use official release documentation and the npm stable tags to select compatible React, React DOM, React Three Fiber, and TypeScript versions.
