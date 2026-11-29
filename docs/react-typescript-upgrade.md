# React and TypeScript upgrade notes

Checked November 29, 2026. These notes capture the versions and migration details verified for the portfolio repository. Recheck npm metadata before a later upgrade.

## Verified package versions

`npm view` reported these latest stable versions:

| Package            | Latest stable |
| ------------------ | ------------- |
| `react`            | `19.3.1`      |
| `react-dom`        | `19.3.1`      |
| `@types/react`     | `19.3.3`      |
| `@types/react-dom` | `19.3.0`      |
| `typescript`       | `7.0.2`       |

The TypeScript registry tags distinguish stable from prerelease: `latest` is `7.0.2`, `beta` is `7.1.0-beta`, and `next` is a `7.1.0-dev` build. TypeScript 7.0 is released and suitable for the project's CLI typecheck; it is not a preview compiler. [TypeScript 7.0 announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) · [TypeScript package metadata](https://www.npmjs.com/package/typescript)

The React release page lists 19.3 as the current minor, and the npm package metadata returned 19.3.1 for both `react` and `react-dom`. [React versions](https://react.dev/versions) · [React package](https://www.npmjs.com/package/react) · [React DOM package](https://www.npmjs.com/package/react-dom)

## TypeScript 7 migration implications

TypeScript 7 is a native Go port. It retains the TypeScript 6.0 type-checking and command-line model, while adopting the configuration defaults and hard errors introduced in 6.0. One ecosystem limitation remains: TypeScript 7.0 does not ship the old programmatic compiler API. Tools that import the compiler API should stay on the TypeScript 6 compatibility package or wait for the new API; the TypeScript team describes a separate 7.1 API. [TypeScript 7.0 announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) · [TypeScript 6.0 transition guidance](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/)

The current `tsconfig.json` already makes several TypeScript 7 defaults explicit: `strict`, `module: "ESNext"`, `moduleResolution: "Bundler"`, `target: "ES2025"`, `types`, `noEmit`, and `skipLibCheck`. It does not use the commonly removed `node10` resolution, `baseUrl`, ES5 target, or legacy module formats. Its `include` covers `src` and `vite.config.ts`; `exclude` omits the legacy `src/features` tree. This makes the CLI typecheck a low-friction migration candidate based on the inspected configuration, but a successful `npm run typecheck` remains the check that confirms compatibility.

The noteworthy TypeScript 7 changes to watch for are:

- `types` now defaults to an empty list. This project already explicitly lists `vite/client`, `jest`, and `@testing-library/jest-dom`; preserve those ambient declarations.
- `rootDir` now defaults to the project root. Because this project has `noEmit: true`, it does not affect output layout; set it only if future emit or declaration output needs a different root.
- Deprecated TypeScript 6 options are hard errors in 7.0. In particular, avoid the removed `moduleResolution: "node10"`, `baseUrl`, ES5 targets, and legacy `module` values.
- The command `tsc some-file.ts` no longer silently ignores a nearby `tsconfig.json`. Continue using the repository's config-based `npm run typecheck` command.
- `stableTypeOrdering` is always enabled. Type-dependent code should not rely on undocumented ordering of union members or diagnostics.
- If a future lint, editor, loader, or build integration imports `typescript` as a library, verify its TypeScript 7 support separately. The current visible scripts call `tsc` and Vite; no direct TypeScript compiler API integration was found.

React is a minor-version upgrade within the established React 19 major, so the React 19 major-upgrade codemods are not needed solely for 19.3.1. React 19.3 does add stable View Transitions and Fragment Refs; they are optional APIs, not required refactors for this portfolio. [React 19.3 release](https://react.dev/blog/2026/09/09/react-19-3) · [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)

React Three Fiber's current `9.8.2` metadata accepts React and React DOM `>=19 <19.4`, which includes 19.3.1. Use the package version actually resolved by the lockfile when checking peer compatibility. [React Three Fiber package metadata](https://www.npmjs.com/package/@react-three/fiber)

## TypeScript conventions for this codebase

Keep named object contracts as interfaces: model data, component props, and other records such as a project, navigation item, or contact method. Use type aliases when the shape is inherently a union, tuple, function type, or a composition that does not need interface extension. That matches the current direction: data and props are object contracts, while `SceneSectionId` and UI status states are string unions. The TypeScript handbook supports both interfaces and aliases for object types; this is a project convention for readability rather than a compiler requirement. [TypeScript object types](https://www.typescriptlang.org/docs/handbook/2/objects.html)

Use `satisfies` to validate static data against an interface or `Record` while retaining useful literal inference. A practical candidate is the `sceneSections` catalog: `as const satisfies readonly SceneSection[]` can check every section while keeping literal IDs and text. Keep the existing tuple pattern `sceneSectionOrder as const` where its literal values intentionally derive `SceneSectionId`. Do not add `satisfies` when an explicit annotation is clearer or when no narrower inferred type is used. [TypeScript 4.9 `satisfies` operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html)

## Sources and verification

- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)
- [Announcing TypeScript 6.0](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/)
- [React 19.3](https://react.dev/blog/2026/09/09/react-19-3)
- [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- Package versions and peer ranges were checked against the npm registry with `npm view` on November 29, 2026.
