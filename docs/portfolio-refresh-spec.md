# Portfolio refresh scope

This records the user's requested work and subsequent clarifications in the current chat.

- Refresh the existing portfolio and its visuals so recruiters and prospective employers can understand Howie's work and experience.
- Research popular open-source 3D JavaScript portfolios on GitHub. Use GPT-6 Luna sub-agents to research, design, plan, and implement the refresh.
- Apply Atomic Design, the anime.js 4 CSS 3D hero framework, React Three Fiber guidance, frontend-design, and Vercel React best practices.
- Preserve a useful 3D experience while making career and project information easy to reach.
- Prefer interfaces for object data models and component props. Keep type aliases for unions, scalar alternatives, and tuples.
- Update React and audit the code against current official React/TypeScript documentation, making useful functionality and lifecycle improvements.
- Use Matt Pocock's standards/spec review approach for the completed changes.
- Validate the result, push to GitHub `main`, and deploy the connected Vercel project to production.

The implementation started from `b020fceaa60b8a8f47a25243b21e80ab09dcb504`, the existing remote `main` at the start of the refresh. This is the comparison baseline for the final code review. The chat requirements above serve as the spec; there is no issue-tracker ticket for this task.

## Implementation decisions

- Present the recruiter page by default and retain the existing React Three Fiber studio at `/?view=studio` with a visible return path.
- Use an original layered interface hero, the owner's project screenshots, a readable career history, a printable résumé, and direct contact links.
- Keep scene assets out of the initial JavaScript path, respect reduced motion, and stop decorative work offscreen.
- Make project screenshots inspectable at full size and fix modal focus behavior found during the audit.
- Use official release documentation and the npm stable tags to select compatible React, React DOM, React Three Fiber, and TypeScript versions.
