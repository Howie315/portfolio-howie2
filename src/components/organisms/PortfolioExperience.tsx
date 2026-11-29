import { experienceEntries } from "../../data/experience";
import ConnectedGlobe from "../molecules/ConnectedGlobe";

export default function PortfolioExperience() {
  return (
    <section
      className="portfolio-experience portfolio-section"
      id="experience"
      aria-labelledby="experience-heading"
    >
      <div className="portfolio-section-intro">
        <p className="portfolio-kicker">Where I've contributed</p>
        <h2 id="experience-heading">
          Built with teams.
          <br />
          Made for people.
        </h2>
        <p>
          Product engineering across financial services, healthcare software,
          and developer tools.
        </p>
        <ConnectedGlobe />
      </div>
      <div className="portfolio-career">
        {experienceEntries.map((entry, index) => {
          const [role, company] = entry.title.split(" - ");
          return (
            <article className="portfolio-role" key={entry.title}>
              <div className="portfolio-role-top">
                <p className="portfolio-dates">{entry.duration}</p>
                {index === 0 && (
                  <span className="portfolio-current">Current role</span>
                )}
              </div>
              <h3>{company}</h3>
              <p className="portfolio-role-title">{role}</p>
              <ul>
                {entry.description.map((description) => (
                  <li key={description}>{description}</li>
                ))}
              </ul>
              <p className="portfolio-tools">
                {entry.technologies.join(" / ")}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
