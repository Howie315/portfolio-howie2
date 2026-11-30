import { useState } from "react";
import type { NavItem } from "../../data/site";

const navigationItems = [
  { label: "Work", href: "#work" },
  { label: "Experience", href: "#experience" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const satisfies ReadonlyArray<NavItem>;

const PortfolioNavigation = () => {
  const [open, setOpen] = useState(false);
  return (
    <header className="portfolio-header">
      <a
        className="portfolio-wordmark"
        href="#top"
        aria-label="Howie Nguyen, back to top"
      >
        howie<span aria-hidden="true">.</span>
      </a>
      <button
        className="portfolio-menu"
        type="button"
        aria-expanded={open}
        aria-controls="portfolio-nav"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? "Close" : "Menu"}
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <nav
        className={`portfolio-nav${open ? " is-open" : ""}`}
        id="portfolio-nav"
        aria-label="Main navigation"
      >
        {navigationItems.map(({ label, href }) => (
          <a href={href} key={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <a
          className="portfolio-resume-link"
          href="/resume.html"
          target="_blank"
          rel="noreferrer"
        >
          View résumé <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </header>
  );
};

export default PortfolioNavigation;
