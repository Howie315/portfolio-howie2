import { lazy, Suspense, type RefObject } from "react";
import { useWebGPUVisibility } from "../../hooks/useWebGPUVisibility";
import VisualBoundary from "./VisualBoundary";

const CursorTrailShader = lazy(() => import("./CursorTrailShader"));

interface CursorTrailGateProps {
  regionRef: RefObject<HTMLElement | null>;
}

const CursorTrailGate = ({ regionRef }: CursorTrailGateProps) => {
  const enabled = useWebGPUVisibility(regionRef, 120);
  return (
    <span className="cursor-trail-mount">
      {enabled ? (
        <VisualBoundary>
          <Suspense fallback={null}>
            <CursorTrailShader />
          </Suspense>
        </VisualBoundary>
      ) : null}
    </span>
  );
};

export default CursorTrailGate;
