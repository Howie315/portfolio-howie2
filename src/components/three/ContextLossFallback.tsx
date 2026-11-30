import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

interface ContextLossFallbackProps {
  onFailure: () => void;
}

/** Return decorative views to their semantic fallback if their context is lost. */
const ContextLossFallback = ({ onFailure }: ContextLossFallbackProps) => {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    const lost = (event: Event): void => {
      event.preventDefault();
      onFailure();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => gl.domElement.removeEventListener("webglcontextlost", lost);
  }, [gl, onFailure]);
  return null;
};

export default ContextLossFallback;
