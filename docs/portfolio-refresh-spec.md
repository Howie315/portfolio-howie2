# Portfolio refresh scope

This records the user's requested work and subsequent clarifications in the current chat.

- Refresh the existing portfolio and its visuals so recruiters and prospective employers can understand Howie's work and experience.
- Research popular open-source 3D JavaScript portfolios on GitHub. Use GPT-6 Luna sub-agents to research, design, plan, and implement the refresh.
- Apply Atomic Design, the anime.js 4 CSS 3D hero framework, React Three Fiber guidance, frontend-design, and Vercel React best practices.
- Replace the retired studio mode with a new, original React Three Fiber interface sculpture on the main page, while keeping career and project information easy to reach.
- Prefer interfaces for object data models and component props. Keep type aliases for unions, scalar alternatives, and tuples.
- Update React and audit the code against current official React/TypeScript documentation, making useful functionality and lifecycle improvements.
- Replace the previous Jira/Bitbucket/FSM bullet with the user's internal MCP integrations for Apptimize, ServiceNow, Microsoft Teams, and Splunk, used by developers and the team's AWS-hosted AI harness for code implementation and review. Keep the website and printable résumé synchronized.
- Use Matt Pocock's standards/spec review approach for the completed changes.
- Validate the result, push to GitHub `main`, and deploy the connected Vercel project to production.

The implementation started from `b020fceaa60b8a8f47a25243b21e80ab09dcb504`, the existing remote `main` at the start of the refresh. This is the comparison baseline for the final code review. The chat requirements above serve as the spec; there is no issue-tracker ticket for this task.

## Implementation decisions

- Remove the old `/?view=studio` mode rather than preserving or repackaging it. Make the recruiter page the single main experience, with a newly engineered R3F interface sculpture integrated into its hero.
- Use a CSS 3D layered interface hero, a real R3F sculpture, the owner's project screenshots, a readable career history, a printable résumé, and direct contact links.
- Keep R3F and scene assets out of the critical initial JavaScript path where practical, respect reduced motion, and stop decorative work offscreen. Provide a useful static visual if WebGL or scene startup fails.
- Make project screenshots inspectable at full size and fix modal focus behavior found during the audit.
- Use official release documentation and the npm stable tags to select compatible React, React DOM, React Three Fiber, and TypeScript versions.
