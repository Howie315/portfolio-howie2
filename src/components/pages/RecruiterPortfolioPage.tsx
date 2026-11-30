import RecruiterLayout from "../templates/RecruiterLayout";
import PortfolioHero from "../organisms/PortfolioHero/PortfolioHero";
import PortfolioWork from "../organisms/PortfolioWork/PortfolioWork";
import PortfolioExperience from "../organisms/PortfolioExperience";
import PortfolioAbout from "../organisms/PortfolioAbout";

const RecruiterPortfolioPage = () => {
  return (
    <RecruiterLayout>
      <PortfolioHero />
      <PortfolioWork />
      <PortfolioExperience />
      <PortfolioAbout />
    </RecruiterLayout>
  );
};

export default RecruiterPortfolioPage;
