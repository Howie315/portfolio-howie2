import type { JSX } from "react";
import { projects } from "../../../data/projects";
import ProjectGallery from "../../molecules/ProjectGallery";
import "./PortfolioWork.css";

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
      {projects.map((project) => (
        <article
          className="portfolio-work__item"
          id={project.id}
          key={project.id}
        >
          <div
            className={`portfolio-work__visual portfolio-work__visual--${project.variant}`}
            role="group"
            aria-label={`${project.title} interface screenshots`}
          >
            <ProjectGallery
              images={project.images}
              title={project.title}
              variant={project.variant}
            />
          </div>

          <div className="portfolio-work__details">
            <p className="portfolio-work__category">
              <span>{project.domain}</span>
              {project.category}
            </p>
            <h3>{project.title}</h3>
            <p className="portfolio-work__summary">{project.summary}</p>
            <div className="portfolio-work__contribution">
              <span>{project.contributionLabel}</span>
              <p>{project.contribution}</p>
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
              View source on GitHub
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default PortfolioWork;
