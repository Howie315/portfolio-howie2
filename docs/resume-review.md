# Resume review

Reviewed November 29, 2026. Target: balanced frontend engineering and AI developer tools roles, as requested by Howie.

## ATS compatibility

No universal ATS score or job-match percentage is assigned. The subsequent [job/template benchmark](resume-job-benchmark.md) compares current employer descriptions, but no single application target or employer ATS was selected. Local PDF text extraction is not an ATS simulator.

- **Format:** one-page, tagged, text-based PDF named `Howie_Nguyen_Resume.pdf`, exported from the editable `public/resume.html` source.
- **Reading order:** contact information, Summary, Professional Experience, Projects, Technical Skills. Plain-text extraction preserves this sequence and the experience bullets.
- **Layout:** Jake-inspired one-column format, Times New Roman, 11 pt print body, standard section names, consistent `MM/YYYY` dates. No tables, text boxes, skill bars, images, page headers/footers, or decorative icons in the PDF. Dates are visually aligned within their role lines and checked in extracted text.
- **Contact:** email, phone, portfolio, GitHub, and LinkedIn appear as visible text in the document body. Seven PDF link annotations include the two project repositories.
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

Each role remains at three bullets. A number is used where supplied; unmeasured work is described through a concrete output and purpose. The six bullets match the portfolio experience data. The projects identify team work; the Sizzle prototype does not imply sole authorship or a shipped production app.

## Evidence and remaining information

- The 12+ adoption figure comes from Howie's report that more than twelve teams use the new tools and AWS-hosted harness. It is not independently audited.
- The 25% and 18% figures, employers, titles, and dates are retained from the current published resume. Older archived entries with conflicting dates were not restored.
- Education details were requested but not supplied. No school, degree, graduation date, certification, location, or additional employment is fabricated.
- A particular application still needs a role-specific review; the mixed-market benchmark is not a complete qualification match. No guarantee of ATS ranking or screening outcome is made.

## Export and verification

Run `npm run resume:export` after editing the resume HTML. It uses installed Playwright Chromium to print the same source with print styles, no page headers/footers, and tagged text. Commit the resulting public PDF alongside the HTML so Vercel does not need a browser during its build.

The exported PDF was reopened with pypdf: one Letter-size page, readable text, and seven link annotations. A Poppler render was visually inspected for clipping, overlaps, missing glyphs, and reading order. The current serif PDF is about 102 kB. Intermediate render/text checks live in ignored `output/pdf/`.
