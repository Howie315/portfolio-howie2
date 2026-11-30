import { lazy, Suspense, useRef } from "react";
import { useWebGPUVisibility } from "../../hooks/useWebGPUVisibility";
import VisualBoundary from "./VisualBoundary";
import "./RippleMedia.css";

const CursorRippleShader = lazy(() => import("./CursorRippleShader"));
interface RippleMediaProps {
  imageUrl: string;
  alt: string;
  width: number;
  height: number;
}

const RippleMedia = ({ imageUrl, alt, width, height }: RippleMediaProps) => {
  const ref = useRef<HTMLElement>(null);
  const enabled = useWebGPUVisibility(ref);
  return (
    <figure className="cursor-ripple-media" ref={ref}>
      <img
        className="cursor-ripple-media__fallback"
        src={imageUrl}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
      />
      {enabled ? (
        <VisualBoundary>
          <Suspense fallback={null}>
            <CursorRippleShader key={imageUrl} imageUrl={imageUrl} />
          </Suspense>
        </VisualBoundary>
      ) : null}
    </figure>
  );
};

export default RippleMedia;
