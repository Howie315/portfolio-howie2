# Resume review

Reviewed November 29, 2026; education restored November 30, 2026. Target: balanced frontend engineering and AI developer tools roles, as requested by Howie.

## ATS compatibility

No universal ATS score or job-match percentage is assigned. The subsequent [job/template benchmark](resume-job-benchmark.md) compares current employer descriptions, but no single application target or employer ATS was selected. Local PDF text extraction is not an ATS simulator.

- **Format:** one-page, tagged, text-based PDF named `Howie_Nguyen_Resume.pdf`, exported from the editable `public/resume.html` source.
- **Reading order:** contact information, Education, Professional Experience, Projects, Technical Skills. The user requested replacing the summary with education from the earlier resume. Plain-text extraction preserves this sequence and the experience bullets.
- **Layout:** Jake-inspired one-column format, Times New Roman, 11 pt print body, standard section names, consistent `MM/YYYY` dates. No tables, text boxes, skill bars, images, page headers/footers, or decorative icons in the PDF. Dates are visually aligned within their role lines and checked in extracted text.
- **Contact:** email, phone, portfolio, GitHub, and LinkedIn appear as visible text in the document body. Nine PDF link annotations include both project repositories and direct links to each project's portfolio screenshots.
- **Submission:** the HTML page now offers a direct PDF download as well as browser printing. The toolbar is excluded from print.

## Keyword coverage

These terms describe supplied experience and projects. The benchmark maps them to job requirements without treating frequency alone as qualification or a guarantee of an interview.

| Area                | Explicit terms retained or surfaced                                                 |
| ------------------- | ----------------------------------------------------------------------------------- |
| Frontend            | React, TypeScript, JavaScript, React Native, HTML, CSS, SCSS, Tailwind CSS          |
| AI integrations     | ChatGPT, Model Context Protocol (MCP), custom widgets, AI harness, AI orchestration |
| Developer workflows | AWS, Nexus, Git, Vercel, CI/CD, code implementation and review                      |
| Data and APIs       | RTK Query, Firebase, Firebase Analytics, MongoDB, API integration                   |
| Project context     | Figma, Kotlin Multiplatform, Swift, Expo, healthcare, financial services            |

## Bullet improvements

| Original emphasis                               | Revised emphasis                                                                                                                                                     |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ChatGPT app displays cards using tools/widgets. | Connects the visible Marketplace cards to custom widgets backed by MCP tools, making the integration concrete.                                                       |
| MCP tools list with no adoption scope.          | Adds the user-reported **12+ teams** using the tools and AWS-hosted harness for implementation/review. This is adoption scale, not a claim of measured time savings. |
| Framework packaged in Nexus.                    | States the artifact's distribution purpose across repositories. No repository count or adoption metric is invented.                                                  |
| Dashboard followed by a list of technologies.   | Connects Figma designs to the dietitian-facing timelines/charts while retaining React, TypeScript, RTK Query, and Firebase Analytics.                                |
| Deployment-time result.                         | Keeps the existing **25%** result and identifies automated deployments, CI/CD pipelines, and caching.                                                                |
| Themes/typography cleanup.                      | Leads with consolidation and retains the existing **18%** reduction in repeated styling code.                                                                        |

Synchrony has four bullets, including the subsequently supplied API-to-MCP migration accomplishment; Sizzle has three. A number is used where supplied; unmeasured work is described through a concrete output and purpose. The seven bullets match the portfolio experience data. The projects identify team work; the Sizzle prototype does not imply sole authorship or a shipped production app.

## Evidence and remaining information

- The 12+ adoption figure comes from Howie's report that more than twelve teams use the new tools and AWS-hosted harness. It is not independently audited.
- The 25% and 18% figures, employers, titles, and dates are retained from the current published resume. Older archived entries with conflicting dates were not restored.
- Education was recovered from the user's earlier `Howie_Nguyen_CS_Resume.pdf` in Downloads: University of California, Riverside, Bachelor of Science in Computer Science (September 2021 - June 2023); San Diego Mesa College, Associate Transfer Degree for Computer Science (August 2019 - June 2021). No GPA, honors, coursework, or new credentials are added.
- A particular application still needs a role-specific review; the mixed-market benchmark is not a complete qualification match. No guarantee of ATS ranking or screening outcome is made.

## Export and verification

Run `npm run resume:export` after editing the resume HTML. It uses installed Playwright Chromium to print the same source with print styles, no page headers/footers, and tagged text. Commit the resulting public PDF alongside the HTML so Vercel does not need a browser during its build.

The exported PDF was reopened with pypdf: one Letter-size page, readable text, and nine link annotations. A Poppler render was visually inspected for clipping, overlaps, missing glyphs, and reading order. Intermediate render/text checks live in ignored `output/pdf/`.

## Final technical, section, formatting, and quantification pass

Applied the user-requested tech-resume-optimizer, resume-formatter, resume-section-builder, resume-quantifier, and creative-portfolio-resume skills after the job benchmark.

- **Technical skills:** four compact categories distinguish languages/styling, frontend frameworks/state, data/APIs, and AI/developer tooling. Redux Toolkit is expanded alongside RTK Query; Expo is supported by the existing JymBois project. No proficiency ratings, unverified cloud services, or job-ad technologies are inserted.
- **Sections:** Education replaces the summary, following the user's November 30 request and the credentials recovered from the earlier resume. Professional Experience, Projects, and Technical Skills follow. Four Synchrony bullets and three Sizzle bullets retain the confirmed accomplishments without expanding to a second page. No certificates, awards, or coursework are added.
- **Formatting:** one Letter page, 0.55-inch margins, Times New Roman, 11 pt body with 1.25 line height, 12 pt section headings with 12 pt top spacing, and 10 pt secondary links. The education restoration slightly tightens line/section spacing while retaining the existing body size and margins. The name is intentionally 24 pt for the Jake-inspired hierarchy. Readability and actual extraction are checked rather than treating every generic size/spacing suggestion as a hard requirement.
- **Metrics:** three of seven employment bullets carry supplied quantitative results: 12+ teams using the tools/harness, 25% less deployment time, and 18% less repeated styling code. The remaining four describe the API-to-MCP migration, ChatGPT app, framework distribution, and dashboard output. No estimates are manufactured to force a number into each bullet. The four named service integrations provide concrete scope without another redundant count.
- **Measurement opportunities:** further substantiated improvements would be the number of active repositories consuming the framework, actual ChatGPT-app adoption, and a defensible dashboard workload or usability measure. These remain questions for future evidence, not claims in this version.
- **Portfolio strategy:** the existing designed, interactive website carries the creative presentation; the PDF stays conventional for applications. New per-project screenshot links connect those two views without embedding images, QR codes, or graphics in the PDF or creating another copy of the career facts to maintain.

## Subsequent MCP migration accomplishment

The user clarified that their personal AI-harness contribution was tool integration, specifically migrating API calls embedded in skills into MCP tools for teams to use. That statement supports the new migration bullet; it does not establish ownership of harness architecture, orchestration, AWS deployment, access controls, logging, evaluation systems, or a measured productivity improvement. Those claims are not added.

The [ResumeSkills collection](https://github.com/paramchoudhary/resumeskills) was reviewed alongside the installed writing, quantification, technical, formatting, section-building, creative-portfolio, tailoring, and version-management guidance relevant to this change. Career facts remain in the existing experience data, editable HTML, and exported PDF, with Git history retaining prior versions. No extra application variants, interview/negotiation documents, or speculative accomplishments are created.
