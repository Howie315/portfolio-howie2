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
      "Built a ChatGPT app that displays Synchrony Marketplace cards using Model Context Protocol (MCP) tools and custom widgets.",
      "Built internal MCP tools for Apptimize, ServiceNow, Microsoft Teams, and Splunk. Developers and the team's AWS-hosted AI harness use them to implement and review code.",
      "Packaged an AI orchestration framework in Nexus for reuse across repositories.",
    ],
    technologies: ["React", "TypeScript", "MCP", "AWS"],
  },
  {
    title: "Front End Engineer - Sizzle",
    duration: "July 2023 - July 2024",
    description: [
      "Built a React and TypeScript dietitian dashboard from Figma designs, with timelines, charts, RTK Query, and Firebase Analytics.",
      "Cut deployment time by 25% through Vercel automation, CI/CD, and caching.",
      "Refined shared SCSS themes and typography, cutting repeated styling code by 18%.",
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
