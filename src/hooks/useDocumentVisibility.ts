import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const notify = (): void => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void): (() => void) => {
  if (listeners.size === 0)
    document.addEventListener("visibilitychange", notify);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0)
      document.removeEventListener("visibilitychange", notify);
  };
};

const getSnapshot = (): boolean => document.visibilityState === "visible";
const getServerSnapshot = (): boolean => false;

/** Share one browser visibility listener across all decorative scenes. */
export const useDocumentVisibility = (): boolean => {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};
