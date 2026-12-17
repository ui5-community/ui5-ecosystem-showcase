# Change Log

## 3.14.2

### Patch Changes

- [#1514](https://github.com/ui5-community/ui5-ecosystem-showcase/pull/1514) [`ff19c79`](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/ff19c79eb12aecf7bc8b161c68486f65bd563e8d) Thanks [@petermuessig](https://github.com/petermuessig)! - Show ts-interface-generator warnings about declarations required in TypeScript control classes during builds and development without enabling debug logging.

## 3.14.1

### Patch Changes

- [#1492](https://github.com/ui5-community/ui5-ecosystem-showcase/pull/1492) [`a6f07c1`](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/a6f07c1b80d49c23a083ed6cb8cdbd587ac14e2d) Thanks [@petermuessig](https://github.com/petermuessig)! - fix(ui5-tooling-transpile): preserve user-configured sourceRoot in emitted source maps
  
  The babelConfig.sourceRoot is overwritten with the absolute project root during transformation to ensure babel-plugin-transform-modules-ui5 resolves namespaces correctly in nested builds. However, this absolute value was leaking into the emitted source maps, making them non-portable.
  
  After the Babel transformation, restore the user-configured sourceRoot (e.g. "./") to the emitted map. This keeps source maps portable while maintaining the absolute sourceRoot needed during the transform phase.
  
  Users can now use `babelConfig.sourceRoot: "./"` in their ui5.yaml configuration and get properly portable source maps with relative paths instead of absolute machine-specific paths.

## 3.14.0

### Minor Changes

- [#1481](https://github.com/ui5-community/ui5-ecosystem-showcase/pull/1481) [`c219bd0`](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/c219bd03e03dec6db3ec8edf200d17ecef2e988f) Thanks [@petermuessig](https://github.com/petermuessig)! - feat: forward dependency project source folders to the transform-ui5 preset so classes from symlinked dependency projects resolve the correct namespace

- [#1480](https://github.com/ui5-community/ui5-ecosystem-showcase/pull/1480) [`9885b62`](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/9885b629d3c8111b6b13ae213d67d53ddd4edb1f) Thanks [@petermuessig](https://github.com/petermuessig)! - feat: add pathAliases option to map import aliases to UI5 module paths via modulesMap; bump babel-preset-transform-ui5 to 7.11.0; improve debug logging for sourceFolders, dependencies and path alias rules

## 3.13.1

### Patch Changes

- [#1435](https://github.com/ui5-community/ui5-ecosystem-showcase/pull/1435) [`6dd8c9b`](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/6dd8c9b71125ff06feb45ef07c5dba8349afe7f1) Thanks [@petermuessig](https://github.com/petermuessig)! - chore(ui5-tooling-transpile): update browserslist to 4.28.8

    Bumps the `browserslist` dependency from `^4.28.2` to `^4.28.8` to pick up
    the latest 4.28.x patch release. All workspace consumers now dedupe onto a
    single `4.28.8` resolution.

## 3.13.0

### Minor Changes

- [#1430](https://github.com/ui5-community/ui5-ecosystem-showcase/pull/1430) [`9aae380`](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/9aae380e35a8d40440fe0e376525d84e2d55d6c0) Thanks [@petermuessig](https://github.com/petermuessig)! - feat(ui5-tooling-transpile): add `useGlobPatterns` flag for glob `includes`/`excludes`

    Adds a `useGlobPatterns` boolean option (default `false`). When enabled, the
    `includes`/`excludes` options (and their `includePatterns`/`excludePatterns` aliases)
    are matched as glob patterns via `minimatch` instead of the classic substring matching,
    aligning the syntax with other UI5 tooling extensions (e.g. `ui5-task-zipper`). With the
    flag enabled, patterns must be written as globs (e.g. `**/thirdparty/**`, `**/*.png`) and
    the built-in image default excludes are globbed automatically. The default remains
    substring matching, so existing configurations are unaffected.

## 3.12.0

### Minor Changes

- [#1414](https://github.com/ui5-community/ui5-ecosystem-showcase/pull/1414) [`2e64891`](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/2e6489192ccf8ddc7b9366e392dfb1545ee51be1) Thanks [@petermuessig](https://github.com/petermuessig)! - Add native JSX/TSX transformation and coverage instrumentation support.
    - New `transformJSX` configuration option (`boolean|Object`) enables the optional peer dependency [`@babel/plugin-transform-react-jsx`](https://babeljs.io/docs/babel-plugin-transform-react-jsx) to transform JSX/TSX syntax. When the value is an object, it is passed through as the plugin's options (e.g. `runtime`, `importSource`). When enabled and no explicit `filePattern` is set, the default file pattern is extended to also handle `jsx`/`tsx` files (`.+(js|jsx)` or `.+(ts|tsx)`).
    - New `coverage` configuration option (`boolean|Object`) enables the optional peer dependency [`babel-plugin-istanbul`](https://www.npmjs.com/package/babel-plugin-istanbul) to instrument the transpiled code for coverage collection. When the value is an object, it is passed through as the plugin's options.
    - Both plugins are only added when the respective configuration option is present/truthy AND the optional dependency can be resolved; otherwise a warning is logged and transpilation continues without the plugin. Both are declared as optional `peerDependencies`.

## 3.11.3

### Patch Changes

- [#1382](https://github.com/ui5-community/ui5-ecosystem-showcase/pull/1382) [`ca396eb`](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/ca396eb77a4970a0dd1a1acf207b46edc661948c) Thanks [@petermuessig](https://github.com/petermuessig)! - fix(ui5-tooling-transpile): preserve `export` modifier on top-level
  declarations in generated `.d.ts` files

    When the task generates `.d.ts` files for a TypeScript library it wraps the
    original source in `declare module "<fqn>" { ... }` so the emitted type
    definition references the fully-qualified UI5 module name. TSC's d.ts
    emitter however strips the `export` modifier from declarations inside an
    ambient module body, turning previously-exported `type` / `enum` /
    `interface` / `class` / `function` / `const` / `let` / `var` / `namespace`
    declarations into module-private symbols that consumers can no longer
    import.

    The task now post-processes the emitted d.ts: it collects the names that
    were re-exported in the original source and re-prepends `export` to the
    matching top-level declarations inside the wrapped module body. Names that
    were never exported in the source remain module-private as before.

    Fixes [#1380](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1380).

## 3.11.2

### Patch Changes

- [#1370](https://github.com/ui5-community/ui5-ecosystem-showcase/pull/1370) [`dd71c42`](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/dd71c421812409d75b7f2e41261b8a79580ea469) Thanks [@petermuessig](https://github.com/petermuessig)! - Bump runtime dependencies to clear open dependabot alerts and pick up upstream patch releases:
    - `cds-plugin-ui5`: `semver` ^7.8.0 → ^7.8.1
    - `ui5-middleware-approuter`: `@sap/approuter` ^22.0.0 → ^22.0.1
    - `ui5-middleware-serveframework`: `node-fetch` ^2.7.0 → ^3.3.2
    - `ui5-middleware-websocket`: `ws` ^8.20.1 → ^8.21.0
    - `ui5-task-copyright`: `@typescript-eslint/typescript-estree` ^8.59.3 → ^8.60.0
    - `ui5-tooling-transpile`: `@babel/core`, `@babel/preset-env`, `@babel/preset-typescript` → ^7.29.7

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [3.11.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.11.0...ui5-tooling-transpile@3.11.1) (2026-05-21)

**Note:** Version bump only for package ui5-tooling-transpile

# [3.11.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.10.1...ui5-tooling-transpile@3.11.0) (2026-03-12)

### Features

- update dependencies ([#1326](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1326)) ([6f16575](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/6f16575680b0c526261b84f83b22743806c8509b))

## [3.10.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.10.0...ui5-tooling-transpile@3.10.1) (2026-01-15)

**Note:** Version bump only for package ui5-tooling-transpile

# [3.10.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.9.2...ui5-tooling-transpile@3.10.0) (2025-12-02)

### Features

- update depedency versions ([#1302](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1302)) ([0a22ebd](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/0a22ebdde9bcbce570eb7ccdda8539e106dc44e1))

## [3.9.2](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.9.1...ui5-tooling-transpile@3.9.2) (2025-09-17)

**Note:** Version bump only for package ui5-tooling-transpile

## [3.9.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.9.0...ui5-tooling-transpile@3.9.1) (2025-09-15)

**Note:** Version bump only for package ui5-tooling-transpile

# [3.9.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.8.0...ui5-tooling-transpile@3.9.0) (2025-07-06)

### Bug Fixes

- update project dependencies ([#1235](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1235)) ([456fb61](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/456fb6143125e3334acafb129e219499b2a1c882))

### Features

- make tooling extension self-registering ([#1236](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1236)) ([8a14c92](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/8a14c922d142ff35659405e9acc532ef8b9a4b38))

# [3.8.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.7.5...ui5-tooling-transpile@3.8.0) (2025-05-14)

### Features

- **ui5-tooling-modules:** jsdoc generation support for seamless web components ([#1210](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1210)) ([9379843](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/9379843cebca49d20129c68da08b5046bf84b236))

## [3.7.5](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.7.4...ui5-tooling-transpile@3.7.5) (2025-03-25)

### Bug Fixes

- **ui5-tooling-transpile:** ensure global namespace for tsx modules ([#1190](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1190)) ([5476f89](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/5476f8956358c50c189c5b411f9277f9bb2a6087))

## [3.7.4](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.7.3...ui5-tooling-transpile@3.7.4) (2025-03-22)

### Bug Fixes

- **ui5-tooling-transpile:** omit ts and tsx from build result ([#1188](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1188)) ([3e67f1f](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/3e67f1f196b2d12c35608e7a9b346d0dd797fa7a))

## [3.7.3](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.7.2...ui5-tooling-transpile@3.7.3) (2025-03-19)

**Note:** Version bump only for package ui5-tooling-transpile

## [3.7.2](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.7.1...ui5-tooling-transpile@3.7.2) (2025-03-11)

### Bug Fixes

- **ui5-tooling-transpile:** avoid top-level use strict directive ([#1181](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1181)) ([62642c0](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/62642c02d8fcf0754f6a342bf229348a09e70774))

## [3.7.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.7.0...ui5-tooling-transpile@3.7.1) (2025-02-07)

### Bug Fixes

- **ui5-tooling-transpile:** fix undefined issue in source map generation ([#1169](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1169)) ([b980626](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/b9806262610aee0a872628c28e4eeeb89d3790a9))

# [3.7.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.6.1...ui5-tooling-transpile@3.7.0) (2025-02-06)

### Features

- general dependencies update ([#1162](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1162)) ([5375d76](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/5375d76496741433330d76ce59a89b39f7ad8a69))

## [3.6.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.6.0...ui5-tooling-transpile@3.6.1) (2025-02-01)

### Bug Fixes

- **ui5-tooling-transpile:** rewrite rel imports of control interfaces to abs ([#1160](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1160)) ([75d30ba](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/75d30ba630620c2b7b5ddb33244f9ab2fee1f43e)), closes [#1150](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1150)

# [3.6.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.5.3...ui5-tooling-transpile@3.6.0) (2025-01-30)

### Features

- **ui5-tooling-transpile:** allow to omit source maps generation ([#1155](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1155)) ([4fc9f1d](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/4fc9f1d98a5ac3c5e8cf753e23a378c52901b96d)), closes [#1151](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1151)
- **ui5-tooling-transpile:** config to set interface JSDoc output ([#1156](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1156)) ([2e3e15b](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/2e3e15bc391fb1e6da952a2d79260462465782ad)), closes [#1109](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1109)
- **ui5-tooling-transpile:** support alternative tsconfig.json ([#1154](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1154)) ([36a7bce](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/36a7bceacfb7dc1f1e993cbbbf29743d15fb161e)), closes [#1138](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1138)

## [3.5.3](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.5.2...ui5-tooling-transpile@3.5.3) (2025-01-08)

### Bug Fixes

- **ui5-tooling-transpile:** allow to break build with failOnDtsErrors=true ([#1148](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1148)) ([37ca8aa](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/37ca8aaf91e46ca596ed39315ab0f38f270ebebc)), closes [#1145](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1145)

## [3.5.2](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.5.1...ui5-tooling-transpile@3.5.2) (2025-01-06)

### Bug Fixes

- **ui5-tooling-transpile:** ensure forward slashes for type definitions ([#1144](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1144)) ([2a9d105](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/2a9d1052887a17aa1f8c6bf0b57848b73893d0a2)), closes [#1143](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1143)

## [3.5.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.5.0...ui5-tooling-transpile@3.5.1) (2024-11-01)

### Bug Fixes

- update dependencies ([#1114](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1114)) ([d7672f2](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/d7672f2cd10f8a5de1da3070050ab98810e0fcf8))

# [3.5.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.4.8...ui5-tooling-transpile@3.5.0) (2024-09-06)

### Features

- enhanced v4 compat + update dependencies ([#1070](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1070)) ([2d7ed16](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/2d7ed1623249febd32ecabdd2b47698f1cd968d5))

## [3.4.8](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.4.7...ui5-tooling-transpile@3.4.8) (2024-08-21)

### Bug Fixes

- **ui5-tooling-transpile:** properly load replaceVersion task ([#1063](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1063)) ([4575da2](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/4575da2407aa88c537bf7a6250a909f236eec0df))

## [3.4.7](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.4.6...ui5-tooling-transpile@3.4.7) (2024-07-22)

**Note:** Version bump only for package ui5-tooling-transpile

## [3.4.6](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.4.5...ui5-tooling-transpile@3.4.6) (2024-07-19)

### Bug Fixes

- **ui5-tooling-transpile:** ensure consistent line endings ([#1038](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1038)) ([f2938cf](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/f2938cf7f4f3ca4b5af7a70623818cdd7c308886)), closes [#1035](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1035)

## [3.4.5](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.4.4...ui5-tooling-transpile@3.4.5) (2024-06-27)

### Bug Fixes

- **ui5-tooling-transpile:** create absolute path for the replaceVersion import ([#1024](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1024)) ([1746d31](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/1746d310d57f5670175c75b12d188a3dc1082081))

## [3.4.4](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.4.3...ui5-tooling-transpile@3.4.4) (2024-06-26)

### Bug Fixes

- **ui5-tooling-transpile:** support replacing versions ([#1023](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1023)) ([945131b](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/945131be790a400ac78e1ff15d6fc2c82ee9d880))

## [3.4.3](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.4.2...ui5-tooling-transpile@3.4.3) (2024-06-02)

**Note:** Version bump only for package ui5-tooling-transpile

## [3.4.2](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.4.1...ui5-tooling-transpile@3.4.2) (2024-05-31)

### Bug Fixes

- **ui5-tooling-transpile:** forward the generateBabelConfig option ([#1011](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1011)) ([e4b6cab](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/e4b6cab2f6d864458ab7ae33165e1b94a3f27678))

## [3.4.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.4.0...ui5-tooling-transpile@3.4.1) (2024-05-15)

**Note:** Version bump only for package ui5-tooling-transpile

# [3.4.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.3.7...ui5-tooling-transpile@3.4.0) (2024-04-21)

### Features

- **ui5-tooling-transpile:** support generation of babel config ([#988](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/988)) ([8496d21](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/8496d2178e2580ce2005bdd618723f5028106ae3))

## [3.3.7](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.3.6...ui5-tooling-transpile@3.3.7) (2024-03-06)

### Bug Fixes

- **ui5-tooling-transpile:** passthrough the complete babel config options ([#975](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/975)) ([7df825e](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/7df825e2a411139d3f703e06ddd4ab4999f3aad6))

## [3.3.6](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.3.5...ui5-tooling-transpile@3.3.6) (2024-03-04)

### Bug Fixes

- **ui5-tooling-transpile:** support JS-based babel config files ([#970](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/970)) ([35cfa45](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/35cfa450c16c4e6dd14b2f8fa8c0fc23b75cb28b)), closes [#966](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/966)

## [3.3.5](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.3.4...ui5-tooling-transpile@3.3.5) (2024-02-23)

### Bug Fixes

- **ui5-tooling-transpile:** support special rhino target via env var ([#959](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/959)) ([3a0cc03](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/3a0cc031ca4b5acf0bbcefb3968416b4248eae61))

## [3.3.4](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.3.3...ui5-tooling-transpile@3.3.4) (2024-02-18)

**Note:** Version bump only for package ui5-tooling-transpile

## [3.3.3](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.3.2...ui5-tooling-transpile@3.3.3) (2024-01-17)

**Note:** Version bump only for package ui5-tooling-transpile

## [3.3.2](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.3.1...ui5-tooling-transpile@3.3.2) (2023-12-15)

### Bug Fixes

- **ui5-tooling-transpile:** more usage of UI5 Tooling V3 APIs ([#923](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/923)) ([380e96c](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/380e96c322f4b770e5b5481d085f8273998d531a))

## [3.3.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.3.0...ui5-tooling-transpile@3.3.1) (2023-12-10)

**Note:** Version bump only for package ui5-tooling-transpile

# [3.3.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.2.7...ui5-tooling-transpile@3.3.0) (2023-12-04)

### Features

- **ui5-tooling-transpile:** support generation of interfaces in task ([#920](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/920)) ([67f277c](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/67f277cd095dd9af6fbaeaa0f5f5beeabdfaf6e5)), closes [#919](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/919)

## [3.2.7](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.2.6...ui5-tooling-transpile@3.2.7) (2023-10-14)

### Bug Fixes

- handle local framework dependencies in middleware ([#884](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/884)) ([fcab7da](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/fcab7dacf0a781812255768923f39da706c1f8e4))

## [3.2.6](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.2.5...ui5-tooling-transpile@3.2.6) (2023-10-03)

### Bug Fixes

- **ui5-tooling-transpile:** re-enable inline config in ui5.yaml ([#866](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/866)) ([2cf9812](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/2cf9812e2fbc140b628afc41b4fdf8f4542eb358)), closes [#864](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/864)

## [3.2.5](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.2.4...ui5-tooling-transpile@3.2.5) (2023-10-02)

**Note:** Version bump only for package ui5-tooling-transpile

## [3.2.4](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.2.3...ui5-tooling-transpile@3.2.4) (2023-09-27)

### Bug Fixes

- **ui5-tooling-transpile:** ignore framework dependencies ([#850](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/850)) ([7482a2d](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/7482a2d23f7acb68de93edd43429a22f053423f7))

## [3.2.3](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.2.2...ui5-tooling-transpile@3.2.3) (2023-09-08)

**Note:** Version bump only for package ui5-tooling-transpile

## [3.2.2](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.2.1...ui5-tooling-transpile@3.2.2) (2023-09-07)

### Bug Fixes

- consistent request path handling of all middlewares ([#833](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/833)) ([11ad435](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/11ad4356ddb6f8503ebf46039ad898b1c4aec7c9)), closes [#817](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/817)

## [3.2.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.2.0...ui5-tooling-transpile@3.2.1) (2023-09-06)

### Bug Fixes

- **ui5-tooling-transpile:** ensure loadPartialConfigAsync works with filters ([#834](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/834)) ([1f33961](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/1f33961b240b37e6f36b90e8b071f7bee366d3a8))

# [3.2.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.1.0...ui5-tooling-transpile@3.2.0) (2023-08-27)

### Features

- **ui5-tooling-transpile:** resolve presets/plugins for babel config options ([#811](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/811)) ([cb17b23](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/cb17b234a8457a00b0d32e7adc366fc8b73c6ae3)), closes [#810](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/810)

# [3.1.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.0.5...ui5-tooling-transpile@3.1.0) (2023-08-25)

### Features

- **ui5-tooling-transpile:** integrate ts-interface-generator ([#787](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/787)) ([7dfa15d](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/7dfa15dfe34aac201a9ff5c501b61716460f05c5))

## [3.0.5](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.0.4...ui5-tooling-transpile@3.0.5) (2023-08-25)

### Bug Fixes

- **ui5-tooling-transpile:** load and normalize the babel config ([#804](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/804)) ([9f3c9fd](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/9f3c9fd9bb9497774d3ecbb2d95951783251e442))
- **ui5-tooling-transpile:** support comments in ts config and babel config ([#806](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/806)) ([17e3302](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/17e3302a5ada070e9c694d530a04e184ce31e650)), closes [#803](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/803)
- **ui5-tooling-transpile:** use latest UI5 Tooling V3 APIs only ([#805](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/805)) ([202c19d](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/202c19d9556078ede196442da0f76bad6bb03e15))

## [3.0.4](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.0.3...ui5-tooling-transpile@3.0.4) (2023-08-24)

### Bug Fixes

- **ui5-tooling-transpile:** support preset/plugin resolution with UI5 tooling binary ([#802](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/802)) ([a3943ab](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/a3943abf118c78bc37019c0a39d5a41adcf240db))

## [3.0.3](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.0.2...ui5-tooling-transpile@3.0.3) (2023-08-12)

### Bug Fixes

- **ui5-tooling-transpile:** include sourceMappingURL into transpiled file ([#791](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/791)) ([2c70de1](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/2c70de11aeff3a6e90b166dd1cc91194877a6405))

## [3.0.2](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.0.1...ui5-tooling-transpile@3.0.2) (2023-08-09)

### Bug Fixes

- **ui5-tooling-transpile:** derive transpileDependencies from tsconfig ([#786](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/786)) ([ba5d734](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/ba5d734bd6772a6c4b05344ec7f69b4d1de4a1ea))

## [3.0.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@3.0.0...ui5-tooling-transpile@3.0.1) (2023-08-01)

### Bug Fixes

- **karma-ui5-transpile:** ensure to instrument test files ([#782](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/782)) ([1d201bb](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/1d201bb394cb4fb2d22c307acde45b6f47b0ed6c))

# [3.0.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.20...ui5-tooling-transpile@3.0.0) (2023-07-31)

### Bug Fixes

- more cleanup of obsolete deps ([#779](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/779)) ([221a843](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/221a843ed1693f8db4233c5c6ea03ce368374046))

### Features

- migration to UI5 Tooling V3 ([#776](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/776)) ([c03bc0e](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/c03bc0e8a8d0b55d38510164c885022e11b597e6))
- prepare versions for release for UI5 Tooling V3 ([#778](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/778)) ([5d2da55](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/5d2da55e77513e026377aca799c413560c651f56)), closes [#770](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/770)

### BREAKING CHANGES

- The support for UI5 Tooling V2 has been removed

## [0.7.20](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.19...ui5-tooling-transpile@0.7.20) (2023-07-17)

### Bug Fixes

- **ui5-tooling-transpile:** allow to forward config options for presets ([#768](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/768)) ([1e61090](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/1e61090a721e854319eecdfabb501966fc137d1f))

## [0.7.19](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.18...ui5-tooling-transpile@0.7.19) (2023-07-16)

### Bug Fixes

- **ui5-tooling-transpile:** add generation context info to index.d.ts ([#764](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/764)) ([03998d4](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/03998d468c5d2516c79a6f98ca849997e6151fc3))
- **ui5-tooling-transpile:** do not stop server for transpile issues ([#766](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/766)) ([2cbfd30](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/2cbfd300de0ca0191dc07af70f92c45f5eb7a078))

## [0.7.18](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.17...ui5-tooling-transpile@0.7.18) (2023-07-05)

### Bug Fixes

- **ui5-tooling-transpile:** include TypeScript sources in build output ([#762](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/762)) ([8998aa5](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/8998aa5b672364167cf02a4329b93a4870e22742))

## [0.7.17](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.16...ui5-tooling-transpile@0.7.17) (2023-07-03)

### Bug Fixes

- **ui5-tooling-transpile:** correct index.d.ts paths for app resources ([#760](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/760)) ([68eaeeb](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/68eaeeb6f8fcd00123f3ecfbb4974d2963570369))

## [0.7.16](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.15...ui5-tooling-transpile@0.7.16) (2023-07-03)

### Bug Fixes

- **ui5-tooling-transpile:** delegate transformAtStartup option ([#759](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/759)) ([2bb3616](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/2bb36165b34896b6d2acd516b952c6c538e0b640))

## [0.7.15](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.14...ui5-tooling-transpile@0.7.15) (2023-07-02)

### Bug Fixes

- **ui5-tooling-transpile:** add option to enable transform at startup ([#758](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/758)) ([5f01f04](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/5f01f045523239d9135562a99f2cab10aec43e25))

## [0.7.14](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.13...ui5-tooling-transpile@0.7.14) (2023-07-01)

### Bug Fixes

- **ui5-tooling-transpile:** transpile at startup + caching ([#757](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/757)) ([6c7946d](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/6c7946d05abf34f11c6ad8ad593f3d418272527e))

## [0.7.13](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.12...ui5-tooling-transpile@0.7.13) (2023-06-21)

### Bug Fixes

- **ui5-tooling-transpile:** consider tsconfig.json for d.ts generation ([#755](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/755)) ([0eb1995](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/0eb19959585bfa8ba0ffab8263a93e992d88f063))

## [0.7.12](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.11...ui5-tooling-transpile@0.7.12) (2023-06-15)

### Bug Fixes

- update dependencies ([#754](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/754)) ([3893473](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/389347300795cfed881dc8be72eeb59d1bf45fff))

## [0.7.11](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.10...ui5-tooling-transpile@0.7.11) (2023-06-03)

### Bug Fixes

- **ui5-tooling-transpile:** allow to inject targetBrowsers via env var ([#751](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/751)) ([26bc59b](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/26bc59b427f746db073861cc2e25c80f253c787e))
- **ui5-tooling-transpile:** ensure absolute module path for ambient modules ([#753](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/753)) ([d1ffda6](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/d1ffda6ae59d163a44327cce312a9bdf05f62427)), closes [#743](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/743)
- update dependencies ([#749](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/749)) ([b1c8cfb](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/b1c8cfb4da1dcd0ae91bee181f539684d767d067))

## [0.7.10](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.9...ui5-tooling-transpile@0.7.10) (2023-05-10)

### Bug Fixes

- **ui5-tooling-transpile:** determine base path for libs and apps ([#741](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/741)) ([8257389](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/82573890aae7034f16402700aa53c8188c325d9a))

## [0.7.9](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.8...ui5-tooling-transpile@0.7.9) (2023-05-09)

### Bug Fixes

- **ui5-tooling-transpile:** config should be found relative to project ([#739](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/739)) ([9ba4dd8](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/9ba4dd84bd720a86565096c04ed14e9c18320fd0))

## [0.7.8](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.7...ui5-tooling-transpile@0.7.8) (2023-04-22)

### Bug Fixes

- **ui5-tooling-transpile:** omit resources also for non-root projects ([78a0f87](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/78a0f87989a18987ef6e0b3f710e434df0b9e1ae))

## [0.7.7](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.6...ui5-tooling-transpile@0.7.7) (2023-04-22)

### Bug Fixes

- **ui5-tooling-transpile:** fix library detection ([e6a4167](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/e6a416787fc564e21de22aa46f8d29b5aa7d6c09))

## [0.7.6](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.5...ui5-tooling-transpile@0.7.6) (2023-04-22)

### Bug Fixes

- **ui5-tooling-transpile:** add support for d.ts source maps ([#735](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/735)) ([cafc5b9](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/cafc5b966cb46ca14dec77cd6fe60bb9c14851bc))
- **ui5-tooling-transpile:** use error logging instead of warnings ([93ec11e](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/93ec11ee043c655ec50e12a7444e4c8d0462c50b))

## [0.7.5](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.4...ui5-tooling-transpile@0.7.5) (2023-04-21)

### Bug Fixes

- **ui5-tooling-transpile:** d.ts files to be modules + generate index.d.ts ([#734](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/734)) ([bc75c8c](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/bc75c8c50bdf694d5283146082eed6792318f87e))

## [0.7.4](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.3...ui5-tooling-transpile@0.7.4) (2023-04-17)

### Bug Fixes

- **ui5-tooling-transpile:** dependency cleanup ([#714](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/714)) ([5971b24](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/5971b24461fd4866ef1e97d48ea0ab39b534305a))

## [0.7.3](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.2...ui5-tooling-transpile@0.7.3) (2023-04-16)

### Bug Fixes

- **ui5-tooling-modules:** ensure \_\_esModule marker being exported ([#728](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/728)) ([8f8afd3](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/8f8afd3cac6abbf4e02ff1546442357df2d76b59)), closes [#726](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/726)

## [0.7.2](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.1...ui5-tooling-transpile@0.7.2) (2023-04-11)

### Bug Fixes

- update dependencies ([#723](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/723)) ([88d90e4](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/88d90e4d94aa8d7d016a316076c87dc195bbee88))

## [0.7.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.7.0...ui5-tooling-transpile@0.7.1) (2023-04-08)

### Bug Fixes

- **ui5-tooling-transpile:** only omit TS sources from build output ([#717](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/717)) ([88d6738](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/88d6738522a657a0b696f67c9081c1d1362bb2e2))

# [0.7.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.6.0...ui5-tooling-transpile@0.7.0) (2023-04-06)

### Features

- **ui5-tooling-transpile:** rework to avoid configurations for default usage ([#712](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/712)) ([97119f6](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/97119f6795d839e305659a64be2f920f25a1392f))

# [0.6.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.5.2...ui5-tooling-transpile@0.6.0) (2023-04-05)

### Features

- karma-ui5-transpile preprocessor ([#711](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/711)) ([b57542a](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/b57542a4d342777bf748aee42eb2247e83f26b6f))

## [0.5.2](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.5.1...ui5-tooling-transpile@0.5.2) (2023-04-02)

### Bug Fixes

- **ui5-tooling-transpile:** use proper fs path for resource tranform ([#708](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/708)) ([eee0014](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/eee0014532e7d606db75df2d490f522d3b04ad26))

## [0.5.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.5.0...ui5-tooling-transpile@0.5.1) (2023-03-31)

### Bug Fixes

- **ui5-tooling-transpile:** correct order of presets ([#707](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/707)) ([760218e](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/760218e60c58d9d9fd95b22cd674ab610f2a1262))

# [0.5.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.4.1...ui5-tooling-transpile@0.5.0) (2023-03-31)

### Bug Fixes

- **ui5-task-zipper:** introduce test for packaging shims ([#702](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/702)) ([d4f7e28](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/d4f7e287e78362719ee687b2e552b4f5adffd0af))
- **ui5-tooling-modules:** allow to define provided dependencies ([#698](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/698)) ([b3dbbac](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/b3dbbac12981b54f3d1ccd6173d1ad1c12504971))
- **ui5-tooling-transpile:** add sourcemaps to default babelrc config ([#700](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/700)) ([81983da](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/81983dae97da94ad9f494b60c23c92f4f3a50594))
- update of project depedencies ([#704](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/704)) ([2f94887](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/2f94887d736e1dde8063de36f8d2ea6584dddc95))

### Features

- **ui5-tooling-transpile:** align and clean-up configuration options ([#701](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/701)) ([8b26e71](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/8b26e716f7cc9b224855f9888f1b7af141cf5dd5))

## [0.4.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.4.0...ui5-tooling-transpile@0.4.1) (2023-03-20)

### Bug Fixes

- implement determineRequiredDependencies for all tasks ([#692](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/692)) ([d27b55e](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/d27b55e5bd2ad95336bdad8f4f07cd0e10ac2ca2))

# [0.4.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.3.7...ui5-tooling-transpile@0.4.0) (2023-03-14)

### Features

- **ui5-tooling-transpile:** generate d.ts and filter ts files ([#693](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/693)) ([56fc521](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/56fc521f3078f0fc87e1c7f950a58701f241f7a7))

## [0.3.7](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.3.6...ui5-tooling-transpile@0.3.7) (2023-02-21)

**Note:** Version bump only for package ui5-tooling-transpile

## [0.3.6](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.3.5...ui5-tooling-transpile@0.3.6) (2023-02-08)

**Note:** Version bump only for package ui5-tooling-transpile

## [0.3.5](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.3.4...ui5-tooling-transpile@0.3.5) (2023-01-23)

**Note:** Version bump only for package ui5-tooling-transpile

## [0.3.4](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.3.3...ui5-tooling-transpile@0.3.4) (2023-01-08)

**Note:** Version bump only for package ui5-tooling-transpile

## [0.3.3](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.3.2...ui5-tooling-transpile@0.3.3) (2023-01-03)

**Note:** Version bump only for package ui5-tooling-transpile

## [0.3.2](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.3.1...ui5-tooling-transpile@0.3.2) (2022-12-31)

**Note:** Version bump only for package ui5-tooling-transpile

## [0.3.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.3.0...ui5-tooling-transpile@0.3.1) (2022-12-20)

### Bug Fixes

- **ui5-tooling-transpile:** fix issue with created config ([a6128b0](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/a6128b04f48729fefe2dece27a240daebcc288a6))

# [0.3.0](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.2.1...ui5-tooling-transpile@0.3.0) (2022-12-20)

### Features

- **ui5-tooling-transpile:** enable config files ([#660](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/660)) ([9f854ec](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/9f854ec45f514664a9b25e85137553877c52577a))

## [0.2.1](https://github.com/ui5-community/ui5-ecosystem-showcase/compare/ui5-tooling-transpile@0.2.0...ui5-tooling-transpile@0.2.1) (2022-12-01)

### Bug Fixes

- **ui5-tooling-transpile:** fix error when no ts file matches for js request ([faea158](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/faea158d66dffee1d924c15e6442e1dd634f3945)), closes [#650](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/650)

# 0.2.0 (2022-08-17)

### Features

- **ui5-tooling-transpile:** new transpile extensions supporting TS ([#568](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/568)) ([8bed8ea](https://github.com/ui5-community/ui5-ecosystem-showcase/commit/8bed8ea6dbf8f9aa37ff0a668ca2e8d4fd6d09b8))
