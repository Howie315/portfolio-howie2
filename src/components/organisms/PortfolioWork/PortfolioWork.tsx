import type { JSX } from "react";
import { projects, type Project } from "../../../data/projects";
import ProjectGallery from "../../molecules/ProjectGallery";
import "./PortfolioWork.css";

interface WorkItem {
  project: Project;
  category: string;
  contributionLabel: string;
  contribution: string;
  variant: "fitness" | "messaging";
  id: string;
  sourceLabel: string;
}

const workItems = [
  {
    project: projects[1],
    category: "Team project",
    contributionLabel: "My contribution",
    contribution:
      "I worked on calendar screens, exercise log dialogs, and the workout database and APIs.",
    variant: "fitness",
    id: "jymbois",
    sourceLabel: "View source on GitHub",
  },
  {
    project: projects[2],
    category: "Team prototype",
    contributionLabel: "Prototype screens",
    contribution:
      "Sign-in, patient details, and conversations with the care team.",
    variant: "messaging",
    id: "sizzle",
    sourceLabel: "View source on GitHub",
  },
] as const satisfies ReadonlyArray<WorkItem>;

export const PortfolioWork = (): JSX.Element => (
  <section
    className="portfolio-work"
    id="work"
    aria-labelledby="portfolio-work-title"
  >
    <div className="portfolio-work__intro">
      <p className="portfolio-work__eyebrow">Web & mobile</p>
      <div className="portfolio-work__heading-row">
        <h2 id="portfolio-work-title">
          Selected work<span>.</span>
        </h2>
        <p className="portfolio-work__lede">
          Two projects, with screenshots and source code.
        </p>
      </div>
    </div>

    <div className="portfolio-work__list">
      {workItems.map(
        ({
          project,
          category,
          contributionLabel,
          contribution,
          variant,
          id,
          sourceLabel,
        }) => (
          <article className="portfolio-work__item" id={id} key={project.title}>
            <div
              className={`portfolio-work__visual portfolio-work__visual--${variant}`}
              role="group"
              aria-label={`${project.title} interface screenshots`}
            >
              <ProjectGallery
                images={project.images}
                title={project.title}
                variant={variant}
              />
            </div>

            <div className="portfolio-work__details">
              <p className="portfolio-work__category">
                <span>
                  {variant === "fitness" ? "Fitness" : "Care coordination"}
                </span>
                {category}
              </p>
              <h3>{project.title}</h3>
              <p className="portfolio-work__summary">{project.summary}</p>
              <div className="portfolio-work__contribution">
                <span>{contributionLabel}</span>
                <p>{contribution}</p>
              </div>
              <dl className="portfolio-work__facts">
                <dt>Built with</dt>
                <dd>{project.technologies.join(" · ")}</dd>
              </dl>
              <a
                className="portfolio-work__link"
                href={project.href}
                target="_blank"
                rel="noreferrer"
              >
                {sourceLabel}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>
        ),
      )}
    </div>
  </section>
);

export default PortfolioWork;
