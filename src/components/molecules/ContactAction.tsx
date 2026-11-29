import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { emailContact } from "../../data/site";
import IconArrowUpRight from "../atoms/IconArrowUpRight/IconArrowUpRight";
import "./ContactAction.css";

interface ContactActionProps {
  className?: string;
}

type CopyStatus = "idle" | "copied" | "failed";

/** A contact action that always responds without relying on an email app. */
export default function ContactAction({
  className = "portfolio-link",
}: ContactActionProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailContact.value)}`;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailContact.value);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  };

  return (
    <>
      <button
        type="button"
        className={`${className} contact-action__trigger`}
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
      >
        Get in touch <IconArrowUpRight />
      </button>
      {createPortal(
        <dialog
          ref={dialogRef}
          className="contact-action__dialog"
          aria-labelledby={headingId}
          onClose={() => setCopyStatus("idle")}
          onClick={(event) => {
            if (event.target === event.currentTarget)
              dialogRef.current?.close();
          }}
        >
          <div className="contact-action__content">
            <button
              type="button"
              className="contact-action__close"
              aria-label="Close contact options"
              autoFocus
              onClick={() => dialogRef.current?.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
            <p className="contact-action__eyebrow">Let's talk</p>
            <h2 className="contact-action__heading" id={headingId}>
              Email Howie
            </h2>
            <p className="contact-action__description">
              Choose how you'd like to get in touch.
            </p>
            <label
              className="contact-action__label"
              htmlFor={`${headingId}-email`}
            >
              Email address
            </label>
            <div className="contact-action__address">
              <input
                id={`${headingId}-email`}
                type="text"
                readOnly
                value={emailContact.value}
                onFocus={(event) => event.currentTarget.select()}
              />
              <button type="button" onClick={copyEmail}>
                {copyStatus === "copied" ? "Copied ✓" : "Copy email"}
              </button>
            </div>
            <p className="contact-action__status" role="status">
              {copyStatus === "copied"
                ? "Email address copied to clipboard."
                : copyStatus === "failed"
                  ? "Select and copy the email address above."
                  : ""}
            </p>
            <div className="contact-action__options">
              <a href={gmailUrl} target="_blank" rel="noreferrer">
                Open Gmail <IconArrowUpRight />
              </a>
              <a href={emailContact.href}>
                Open email app <IconArrowUpRight />
              </a>
            </div>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
