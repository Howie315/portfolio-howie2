import { createTimeline, stagger } from "animejs";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import "./PortfolioHero.css";

interface PointerPosition {
  x: number;
  y: number;
}

const PortfolioHero = (): React.JSX.Element => {
  const visualRef = useRef<HTMLDivElement | null>(null);
  const [isActive, setIsActive] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const visual = visualRef.current;
    if (!visual) {
      return undefined;
    }

    let isInView = false;
    const updateActivity = (): void => {
      setIsActive(isInView && document.visibilityState === "visible");
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = Boolean(entry?.isIntersecting);
        updateActivity();
      },
      { threshold: 0.15 },
    );
    observer.observe(visual);
    document.addEventListener("visibilitychange", updateActivity);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateActivity);
    };
  }, []);

  useEffect(() => {
    if (!isActive || prefersReducedMotion) {
      return undefined;
    }

    const visual = visualRef.current;
    if (!visual) {
      return undefined;
    }

    const targets = visual.querySelectorAll<HTMLElement>("[data-hero-enter]");
    const entrance = createTimeline().add(targets, {
      opacity: [0, 1],
      delay: stagger(80),
      duration: 620,
      ease: "outCubic",
    });

    return () => {
      entrance.revert();
    };
  }, [isActive, prefersReducedMotion]);

  useEffect(() => {
    const visual = visualRef.current;
    if (!visual || prefersReducedMotion || !isActive) {
      return undefined;
    }

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) {
      return undefined;
    }

    let frame = 0;
    let pointer: PointerPosition | null = null;
    let rotation = { x: 0, y: 0 };

    const update = (): void => {
      frame = 0;
      if (!pointer || !isActive) {
        return;
      }

      const bounds = visual.getBoundingClientRect();
      const targetX = ((pointer.y - bounds.top) / bounds.height - 0.5) * -5;
      const targetY = ((pointer.x - bounds.left) / bounds.width - 0.5) * 7;
      rotation = {
        x: rotation.x + (targetX - rotation.x) * 0.12,
        y: rotation.y + (targetY - rotation.y) * 0.12,
      };
      visual.style.setProperty(
        "--scene-rotate-x",
        `${rotation.x.toFixed(2)}deg`,
      );
      visual.style.setProperty(
        "--scene-rotate-y",
        `${rotation.y.toFixed(2)}deg`,
      );

      if (
        Math.abs(targetX - rotation.x) > 0.03 ||
        Math.abs(targetY - rotation.y) > 0.03
      ) {
        frame = window.requestAnimationFrame(update);
      }
    };

    const handlePointerMove = (event: PointerEvent): void => {
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) {
        frame = window.requestAnimationFrame(update);
      }
    };

    const handlePointerLeave = (): void => {
      pointer = null;
      visual.style.setProperty("--scene-rotate-x", "0deg");
      visual.style.setProperty("--scene-rotate-y", "0deg");
      rotation = { x: 0, y: 0 };
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    visual.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    visual.addEventListener("pointerleave", handlePointerLeave, {
      passive: true,
    });

    return () => {
      visual.removeEventListener("pointermove", handlePointerMove);
      visual.removeEventListener("pointerleave", handlePointerLeave);
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
      visual.style.setProperty("--scene-rotate-x", "0deg");
      visual.style.setProperty("--scene-rotate-y", "0deg");
    };
  }, [isActive, prefersReducedMotion]);

  return (
    <section
      className="portfolio-hero"
      id="top"
      aria-labelledby="portfolio-hero-title"
    >
      <div className="portfolio-hero__layout">
        <div className="portfolio-hero__copy">
          <p className="portfolio-hero__eyebrow" data-hero-enter>
            <span className="portfolio-hero__status" aria-hidden="true" />
            Frontend engineer · React &amp; TypeScript
          </p>
          <h1
            id="portfolio-hero-title"
            className="portfolio-hero__title"
            data-hero-enter
          >
            I make the <span>complex</span> feel clear.
          </h1>
          <p className="portfolio-hero__intro" data-hero-enter>
            I&apos;m <strong>Howie Nguyen</strong>, a Frontend Software Engineer
            at Synchrony. I build thoughtful product interfaces with React and
            TypeScript, bringing design systems and complex user flows into
            focus.
          </p>
          <div className="portfolio-hero__actions" data-hero-enter>
            <a
              className="portfolio-hero__button portfolio-hero__button--primary"
              href="#work"
            >
              Explore selected work <span aria-hidden="true">↘</span>
            </a>
            <a
              className="portfolio-hero__button portfolio-hero__button--text"
              href="#contact"
            >
              Get in touch <span aria-hidden="true">↗</span>
            </a>
            <a
              className="portfolio-hero__button portfolio-hero__button--studio"
              href="?view=studio"
            >
              Enter 3D studio <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="portfolio-hero__meta" data-hero-enter>
            <span>Currently building</span>
            <span className="portfolio-hero__meta-rule" aria-hidden="true" />
            <span>Accessible, high-trust product experiences</span>
          </div>
        </div>

        <div
          ref={visualRef}
          className={`portfolio-hero__visual${isActive ? " is-active" : ""}${prefersReducedMotion ? " is-static" : ""}`}
          aria-hidden="true"
        >
          <div className="portfolio-hero__orbit portfolio-hero__orbit--outer" />
          <div className="portfolio-hero__orbit portfolio-hero__orbit--inner" />
          <div className="portfolio-hero__scene">
            <div className="portfolio-hero__scene-backdrop" />
            <div
              className="portfolio-hero__note portfolio-hero__note--top"
              data-hero-enter
            >
              <span className="portfolio-hero__note-dot" />
              <span>Thoughtful by design</span>
            </div>

            <div className="portfolio-hero__interface" data-hero-enter>
              <div className="portfolio-hero__window-bar">
                <span />
                <span />
                <span />
                <span className="portfolio-hero__window-label">
                  Howie / interface study
                </span>
              </div>
              <div className="portfolio-hero__interface-body">
                <div className="portfolio-hero__rail">
                  <span className="is-selected" />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="portfolio-hero__dashboard">
                  <div className="portfolio-hero__dash-head">
                    <div>
                      <span className="portfolio-hero__micro-label">
                        Product engineering
                      </span>
                      <span className="portfolio-hero__dash-title">
                        From intent to interface
                      </span>
                    </div>
                    <span className="portfolio-hero__avatar">H</span>
                  </div>
                  <div className="portfolio-hero__metric-row">
                    <div className="portfolio-hero__metric-card">
                      <span className="portfolio-hero__micro-label">
                        UI systems
                      </span>
                      <strong>
                        React <small>+ TS</small>
                      </strong>
                      <span className="portfolio-hero__progress">
                        <i />
                      </span>
                    </div>
                    <div className="portfolio-hero__metric-card portfolio-hero__metric-card--tint">
                      <span className="portfolio-hero__micro-label">
                        AI integrations
                      </span>
                      <strong>MCP</strong>
                      <span className="portfolio-hero__progress">
                        <i />
                      </span>
                    </div>
                  </div>
                  <div className="portfolio-hero__activity">
                    <span className="portfolio-hero__micro-label">
                      Things I build
                    </span>
                    <span className="portfolio-hero__activity-row">
                      <i /> Marketplace cards <b>ChatGPT Apps</b>
                    </span>
                    <span className="portfolio-hero__activity-row">
                      <i /> Shared workflows <b>Nexus package</b>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="portfolio-hero__code-card" data-hero-enter>
              <span className="portfolio-hero__micro-label">
                Reusable by default
              </span>
              <code>
                <i>interface</i> ViewProps {"{"}
                <br />
                {"  "}title: <b>string</b>;<br />
                {"}"}
              </code>
              <div className="portfolio-hero__code-underline" />
            </div>

            <div
              className="portfolio-hero__note portfolio-hero__note--bottom"
              data-hero-enter
            >
              <span className="portfolio-hero__check">✓</span>
              <span>
                Built to scale <b>↗</b>
              </span>
            </div>
            <div className="portfolio-hero__orb" data-hero-enter />
          </div>
          <p className="portfolio-hero__visual-caption">
            A little structure makes a big difference.
          </p>
        </div>
      </div>
    </section>
  );
};

export default PortfolioHero;
