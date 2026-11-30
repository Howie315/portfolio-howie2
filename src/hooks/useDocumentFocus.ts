import { useSyncExternalStore } from "react";

const subscribe = (notify: () => void): (() => void) => {
  window.addEventListener("focus", notify);
  window.addEventListener("blur", notify);

  return () => {
    window.removeEventListener("focus", notify);
    window.removeEventListener("blur", notify);
  };
};

const getSnapshot = (): boolean => document.hasFocus();
const getServerSnapshot = (): boolean => false;

export const useDocumentFocus = (): boolean =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
