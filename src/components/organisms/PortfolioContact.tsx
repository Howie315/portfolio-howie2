import { useState } from "react";
import { contactMethods, emailContact } from "../../data/site";
import ContactAction from "../molecules/ContactAction";
import CursorTrailGate from "../molecules/CursorTrailGate";
import "../molecules/cursor-trail.css";

type CopyStatus = "idle" | "copied" | "failed";

export default function PortfolioContact() {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const email = emailContact;
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email.value);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  };
  return (
    <footer
      className="portfolio-contact cursor-trail-region"
      id="contact"
      aria-labelledby="contact-heading"
    >
      <div className="cursor-trail-layer" aria-hidden="true">
        <CursorTrailGate />
      </div>
      <div className="portfolio-contact-top cursor-trail-content">
        <div>
          <p className="portfolio-kicker">Let's talk</p>
          <h2 id="contact-heading">
            Good work starts
            <br />
            with a conversation<span>.</span>
          </h2>
          <p>
            Hiring for frontend engineering, product UI, or AI integration work?
            <br />
            I'd love to hear about your team.
          </p>
        </div>
        <ContactAction />
      </div>
      <div className="portfolio-contact-links cursor-trail-content">
        <a href={email.href}>{email.value}</a>
        <button onClick={copyEmail} type="button">
          {copyStatus === "copied" ? "Email copied ✓" : "Copy email"}
        </button>
        <span role="status" className="portfolio-copy-status">
          {copyStatus === "failed"
            ? "Please select the email address to copy it."
            : copyStatus === "copied"
              ? "Email address copied to clipboard."
              : ""}
        </span>
        <div>
          {contactMethods
            .filter((method) => ["LinkedIn", "GitHub"].includes(method.label))
            .map((method) => (
              <a
                key={method.label}
                href={method.href}
                target="_blank"
                rel="noreferrer"
              >
                {method.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
        </div>
      </div>
      <div className="portfolio-footer-meta cursor-trail-content">
        <a className="portfolio-wordmark" href="#top">
          howie<span>.</span>
        </a>
        <p>Thoughtful interfaces. Solid engineering.</p>
        <p>© {new Date().getFullYear()} Howie Nguyen</p>
      </div>
    </footer>
  );
}
