import { useEffect, useState } from "react";
import { isWebGLSupported } from "../utils/webgl";

type WebGLStatus = "unchecked" | "supported" | "unsupported";

/** Probe only when a scene is eligible, retaining the result on later visits. */
export const useWebGLSupport = (enabled: boolean): WebGLStatus => {
  const [status, setStatus] = useState<WebGLStatus>("unchecked");
  useEffect(() => {
    if (enabled && status === "unchecked")
      setStatus(isWebGLSupported() ? "supported" : "unsupported");
  }, [enabled, status]);
  return status;
};
