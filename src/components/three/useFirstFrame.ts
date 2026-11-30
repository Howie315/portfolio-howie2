import { useCallback, useRef } from "react";

/** Signal readiness once, after this renderer has presented its first frame. */
export const useFirstFrame = (onReady: () => void): (() => void) => {
  const presented = useRef(false);

  return useCallback(() => {
    if (presented.current) return;

    presented.current = true;
    queueMicrotask(onReady);
  }, [onReady]);
};
