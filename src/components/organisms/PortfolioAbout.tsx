import { profile } from "../../data/site";
import PortfolioLink from "../atoms/PortfolioLink";

export default function PortfolioAbout() {
  return (
    <section
      className="portfolio-about portfolio-section"
      id="about"
      aria-labelledby="about-heading"
    >
      <div className="portfolio-portrait">
        <img
          src={profile.image}
          alt={profile.alt}
          loading="lazy"
          width="600"
          height="750"
        />
        <span>Howie, away from the keyboard.</span>
      </div>
      <div className="portfolio-about-copy">
        <p className="portfolio-kicker">A little about me</p>
        <h2 id="about-heading">
          I care about
          <br />
          the details you feel.
        </h2>
        <p>
          I'm Howie, a frontend engineer working at the intersection of product
          interfaces, reusable systems, and AI integrations.
        </p>
        <p>
          I work with React and TypeScript to turn complex requirements into
          useful, approachable experiences. I enjoy connecting the details of a
          screen with the architecture that keeps it maintainable.
        </p>
        <p>
          Outside of work, you'll find me lifting, playing racket sports,
          reading manga, or exploring what makes a digital experience memorable.
        </p>
        <div className="portfolio-capabilities">
          <div>
            <h3>Interface engineering</h3>
            <p>React · TypeScript · Responsive UI · Design systems</p>
          </div>
          <div>
            <h3>Connected products</h3>
            <p>API integration · AI interfaces · Developer workflows</p>
          </div>
        </div>
        <PortfolioLink href="?view=studio" secondary>
          Explore my 3D studio
        </PortfolioLink>
      </div>
    </section>
  );
}
