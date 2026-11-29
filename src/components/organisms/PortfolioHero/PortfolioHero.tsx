import { createScope, createTimeline, stagger } from "animejs";
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import ContactAction from "../../molecules/ContactAction";
import "./PortfolioHero.css";

export default function PortfolioHero() {
  const root = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    if (!root.current || reduced) return;
    const scope = createScope({ root: root.current }).add(() => {
      createTimeline({ defaults: { duration: 800, ease: "outCubic" } }).add(
        "[data-hero-enter]",
        { opacity: [0, 1], translateY: [22, 0], delay: stagger(85) },
      );
    });
    return () => scope.revert();
  }, [reduced]);
  return (
    <section
      className="portfolio-hero"
      id="top"
      ref={root}
      aria-labelledby="portfolio-hero-title"
    >
      <div className="portfolio-hero__masthead" data-hero-enter>
        <h1 id="portfolio-hero-title">
          Howie <span>Nguyen</span>
          <span className="portfolio-hero__period">.</span>
        </h1>
        <p>
          Frontend engineer
          <br /> React, TypeScript & AI tools
        </p>
      </div>
      <div className="portfolio-hero__introduction">
        <div className="portfolio-hero__copy">
          <p className="portfolio-hero__eyebrow" data-hero-enter>
            <span /> Currently at Synchrony
          </p>
          <h2 data-hero-enter>
            Interfaces with purpose.
            <br />
            <em>A mind that explores.</em>
          </h2>
          <p className="portfolio-hero__intro" data-hero-enter>
            I build product interfaces with React and TypeScript, and internal
            AI tools that help developers implement and review code.
          </p>
          <div className="portfolio-hero__actions" data-hero-enter>
            <a
              className="portfolio-hero__button portfolio-hero__button--primary"
              href="#work"
            >
              View my work <span aria-hidden="true">↗</span>
            </a>
            <ContactAction className="portfolio-hero__button portfolio-hero__button--text" />
          </div>
        </div>
        <div className="portfolio-hero__scene-caption">
          <span>An animated landscape</span>
          <p>Valley of the End.</p>
          <a href="#work">Scroll to selected work ↓</a>
        </div>
      </div>
      <p className="portfolio-hero__credit">
        Adapted model by{" "}
        <a
          href="https://sketchfab.com/3d-models/valley-of-the-end-cba6fe75daf641a3810ec8b95544327c"
          target="_blank"
          rel="noreferrer"
        >
          jmartinez20592 / JMARTZ504
        </a>{" "}
        ·{" "}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noreferrer"
        >
          CC BY 4.0
        </a>
      </p>
    </section>
  );
}
