import { useCallback, useSyncExternalStore } from "react";

/** Subscribe to the browser value instead of mirroring it in component state. */
export const useMediaQuery = (query: string, serverValue = false): boolean => {
  const subscribe = useCallback(
    (notify: () => void): (() => void) => {
      const media = window.matchMedia?.(query);

      media?.addEventListener("change", notify);

      return () => media?.removeEventListener("change", notify);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(query)?.matches ?? serverValue,
    () => serverValue,
  );
};
