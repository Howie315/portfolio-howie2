import { useMediaQuery } from "./useMediaQuery";

// Keep the server and unavailable-matchMedia snapshots motion-safe.
export const usePrefersReducedMotion = (): boolean =>
  useMediaQuery("(prefers-reduced-motion: reduce)", true);
