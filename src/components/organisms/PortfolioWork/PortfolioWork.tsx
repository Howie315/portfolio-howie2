import type { JSX } from "react";
import { projects, type Project } from "../../../data/projects";
import ProjectGallery from "../../molecules/ProjectGallery";
import "./PortfolioWork.css";

interface WorkItem {
  project: Project;
  summary: string;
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
    summary:
      "A mobile fitness tracker for planning workouts, logging exercises, using a rest timer, and reviewing activity by date.",
    category: "Mobile product · Team project",
    contributionLabel: "My contribution",
    contribution:
      "Contributed the calendar experience, exercise log modals, and database and API work for workout records.",
    variant: "fitness",
    id: "jymbois",
    sourceLabel: "Explore JymBois on GitHub",
  },
  {
    project: projects[2],
    summary:
      "A cross-platform messaging concept for dietitians and patients, organized for Android, iOS, and web.",
    category: "Cross-platform product · Team project",
    contributionLabel: "Project focus",
    contribution:
      "Messaging and account flows for dietitians and patients, organized across Android, iOS, shared, and web targets.",
    variant: "messaging",
    id: "sizzle",
    sourceLabel: "Explore Sizzle Messaging on GitHub",
  },
] as const satisfies ReadonlyArray<WorkItem>;

export const PortfolioWork = (): JSX.Element => (
  <section
    className="portfolio-work"
    id="work"
    aria-labelledby="portfolio-work-title"
  >
    <div className="portfolio-work__intro">
      <p className="portfolio-work__eyebrow">A few things I’ve helped make</p>
      <div className="portfolio-work__heading-row">
        <h2 id="portfolio-work-title">
          Selected work<span>.</span>
        </h2>
        <p className="portfolio-work__lede">
          Product interfaces shaped around real tasks, clear feedback, and the
          people using them.
        </p>
      </div>
    </div>

    <div className="portfolio-work__list">
      {workItems.map(
        ({
          project,
          summary,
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
              <p className="portfolio-work__summary">{summary}</p>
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
