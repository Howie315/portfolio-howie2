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
      "Built Model Context Protocol (MCP) tools used by 12+ teams with an AWS-hosted AI harness for code implementation and review, integrating Apptimize, ServiceNow, Microsoft Teams, and Splunk.",
      "Migrated API calls embedded in agent skills into reusable MCP tools for teams' code implementation and review workflows.",
      "Built a ChatGPT app that presents Synchrony Marketplace cards through custom widgets backed by MCP tools.",
      "Published a reusable AI orchestration framework to Nexus for distribution across repositories.",
    ],
    technologies: ["React", "TypeScript", "MCP", "AWS"],
  },
  {
    title: "Front End Engineer - Sizzle",
    duration: "July 2023 - July 2024",
    description: [
      "Developed a React and TypeScript dashboard for dietitians, translating Figma designs into patient timelines and charts with RTK Query and Firebase Analytics.",
      "Reduced deployment time by 25% with automated Vercel deployments, CI/CD pipelines, and caching.",
      "Consolidated shared SCSS themes and typography, reducing repeated styling code by 18%.",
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
