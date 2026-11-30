import * as Effect from "effect/Effect";

interface Disposable {
  dispose(): void;
}

/** Bracket synchronous work with a temporary resource; never use for scene-owned assets. */
export const withDisposable = <Resource extends Disposable, Result>(
  acquire: () => Resource,
  use: (resource: Resource) => Result,
): Result =>
  Effect.acquireUseRelease(
    Effect.sync(acquire),
    (resource) => Effect.sync(() => use(resource)),
    (resource) => Effect.sync(() => resource.dispose()),
  ).pipe(Effect.runSync);
