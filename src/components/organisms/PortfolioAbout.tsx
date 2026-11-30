import { profile } from "../../data/site";
import RippleMedia from "../molecules/RippleMedia";

const PortfolioAbout = () => {
  return (
    <section
      className="portfolio-about portfolio-section"
      id="about"
      aria-labelledby="about-heading"
    >
      <div className="portfolio-portrait">
        <RippleMedia
          imageUrl={profile.image}
          alt={profile.alt}
          width={600}
          height={750}
        />
        <span>Howie Nguyen</span>
      </div>
      <div className="portfolio-about-copy">
        <p className="portfolio-kicker">Outside the résumé</p>
        <h2 id="about-heading">
          A little about
          <br /> me.
        </h2>
        <p>
          I enjoy following a feature from the screen through to the API behind
          it.
        </p>
        <p>
          Outside work, I lift a lot and play tennis and pickleball. I'm a big
          foodie too, and I like reading manga when I'm taking it easy.
        </p>
      </div>
    </section>
  );
};

export default PortfolioAbout;
