import { Component, lazy, Suspense, type ReactNode } from "react";
import RecruiterPortfolioPage from "./components/pages/RecruiterPortfolioPage";

const PortfolioStudio = lazy(
  () => import("./components/pages/PortfolioScenePage"),
);

interface StudioBoundaryProps {
  children: ReactNode;
}

interface StudioBoundaryState {
  failed: boolean;
}

class StudioBoundary extends Component<
  StudioBoundaryProps,
  StudioBoundaryState
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="studio-loading">
        <p>The 3D studio couldn't load on this device.</p>
        <a href="/">Return to portfolio</a>
      </div>
    ) : (
      this.props.children
    );
  }
}

const App = (): React.JSX.Element => {
  const studio =
    new URLSearchParams(window.location.search).get("view") === "studio";
  if (!studio) return <RecruiterPortfolioPage />;
  return (
    <StudioBoundary>
      <a className="studio-back" href="/">
        ← Back to portfolio
      </a>
      <Suspense
        fallback={
          <div className="studio-loading">
            <p>Opening the 3D studio…</p>
            <a href="/">Return to portfolio</a>
          </div>
        }
      >
        <PortfolioStudio />
      </Suspense>
    </StudioBoundary>
  );
};

export default App;
