import type { ReactNode } from "react";

interface PortfolioLinkProps {
  href: string;
  children: ReactNode;
  secondary?: boolean;
  external?: boolean;
}

/** Atom: a consistent text or filled link with a decorative direction cue. */
export default function PortfolioLink({
  href,
  children,
  secondary,
  external,
}: PortfolioLinkProps) {
  return (
    <a
      className={`portfolio-link${secondary ? " portfolio-link--text" : ""}`}
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {children}
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 19 19 5M5 5h14v14"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    </a>
  );
}
