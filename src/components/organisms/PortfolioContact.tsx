import { useRef } from "react";
import { contactMethods, emailContact } from "../../data/site";
import { useClipboard, type CopyStatus } from "../../hooks/useClipboard";
import ContactAction from "../molecules/ContactAction";
import CursorTrailGate from "../molecules/CursorTrailGate";
import "../molecules/cursor-trail.css";

const copyMessages = {
  idle: "",
  copied: "Email address copied to clipboard.",
  failed: "Please select the email address to copy it.",
} satisfies Record<CopyStatus, string>;

const PortfolioContact = () => {
  const regionRef = useRef<HTMLElement>(null);
  const email = emailContact;
  const { status: copyStatus, copy: copyEmail } = useClipboard(email.value);
  return (
    <footer
      ref={regionRef}
      className="portfolio-contact cursor-trail-region"
      id="contact"
      aria-labelledby="contact-heading"
    >
      <div className="cursor-trail-layer" aria-hidden="true">
        <CursorTrailGate regionRef={regionRef} />
      </div>
      <div className="portfolio-contact-top cursor-trail-content">
        <div>
          <p className="portfolio-kicker">Contact</p>
          <h2 id="contact-heading">
            Let's talk<span>.</span>
          </h2>
          <p>
            If you're hiring a frontend engineer, I'd like to hear about the
            role.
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
          {copyMessages[copyStatus]}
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
        <p>© {new Date().getFullYear()} Howie Nguyen</p>
      </div>
    </footer>
  );
};

export default PortfolioContact;
