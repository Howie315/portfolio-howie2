export interface ExperienceEntry {
  title: string;
  duration: string;
  description: ReadonlyArray<string>;
  technologies: ReadonlyArray<string>;
  link?: string;
}

export const experienceEntries: ReadonlyArray<ExperienceEntry> = [
  {
    title: "Front End Software Engineer - Synchrony Financial",
    duration: "July 2024 - Present",
    description: [
      "Built Model Context Protocol (MCP) tools used by 12+ teams for coding and review in an AWS-hosted AI harness, integrating Apptimize, ServiceNow, Microsoft Teams, and Splunk.",
      "Migrated API calls out of individual agent skills into MCP tools that teams could reuse across workflows.",
      "Developed custom ChatGPT widgets that render Synchrony Marketplace cards from API data retrieved through MCP.",
      "Packaged and published an AI orchestration framework in Nexus so teams could reuse it across repositories.",
    ],
    technologies: ["React", "TypeScript", "MCP", "AWS"],
  },
  {
    title: "Front End Engineer - Sizzle",
    duration: "July 2023 - July 2024",
    description: [
      "Translated Figma designs into patient timelines and charts for a React and TypeScript dashboard for dietitians, using RTK Query and Firebase Analytics.",
      "Cut deployment time by 25% by automating releases on Vercel and adding caching to the CI/CD pipeline.",
      "Cut duplicate styling code by 18% by consolidating SCSS themes and typography.",
    ],
    technologies: [
      "React",
      "TypeScript",
      "Firebase Analytics",
      "RTK Query",
      "Vercel",
      "SCSS",
    ],
  },
];
