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
      "Equipped 12+ teams with Model Context Protocol (MCP) tools for coding and review in an AWS-hosted AI harness, integrating Apptimize, ServiceNow, Microsoft Teams, Splunk, and other systems.",
      "Made API integrations reusable across agent workflows by moving calls out of individual skills into shared MCP tools.",
      "Brought Synchrony Marketplace into ChatGPT with interactive widgets that render cards from API data retrieved through MCP.",
      "Published Synchrony's first AI orchestration package to Nexus, driving adoption across the organization and enabling new AI engineering projects.",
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
