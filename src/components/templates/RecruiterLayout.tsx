import type { ReactNode } from "react";
import PortfolioNavigation from "../organisms/PortfolioNavigation";
import PortfolioContact from "../organisms/PortfolioContact";
import PortfolioEnvironment from "../organisms/PortfolioEnvironment";
import "../../quarks/portfolio.css";
import "./RecruiterLayout.css";

interface RecruiterLayoutProps {
  children: ReactNode;
}

const RecruiterLayout = ({ children }: RecruiterLayoutProps) => {
  return (
    <div className="recruiter-site">
      <PortfolioEnvironment />
      <a className="portfolio-skip" href="#main">
        Skip to content
      </a>
      <PortfolioNavigation />
      <main id="main">{children}</main>
      <PortfolioContact />
    </div>
  );
};

export default RecruiterLayout;
