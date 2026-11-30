import { useCallback, useState } from "react";
import * as Effect from "effect/Effect";

export type CopyStatus = "idle" | "copied" | "failed";

/** Keep the browser write inside the click gesture; permission errors become UI state. */
export const useClipboard = (text: string) => {
  const [status, setStatus] = useState<CopyStatus>("idle");

  const copy = useCallback(async (): Promise<void> => {
    const result = await Effect.tryPromise(() =>
      navigator.clipboard.writeText(text),
    ).pipe(
      Effect.match({
        onFailure: () => "failed" as const,
        onSuccess: () => "copied" as const,
      }),
      Effect.runPromise,
    );
    setStatus(result);
  }, [text]);

  const reset = useCallback((): void => setStatus("idle"), []);

  return { status, copy, reset };
};
