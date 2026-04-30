# Contributing

Contributions are always welcome, no matter how large or small!

We want this community to be friendly and respectful to each other. Please follow it in all your interactions with the project. Before contributing, please read the [code of conduct](./CODE_OF_CONDUCT.md).

## Architecture overview

This library is built with [Nitro Modules](https://nitro.margelo.com). Every module follows a 3-layer structure:

1. **TypeScript spec** — `src/nitro/specs/<Name>.nitro.ts`  
   The single source of truth. Declares the `HybridObject` or `HybridView` interface. Re-run `yarn nitrogen` after any edit here.

2. **Generated code** — `nitrogen/generated/` (never edit manually)  
   Nitrogen produces C++ ShadowNodes, Swift/Kotlin protocol stubs, and Fabric config JSON. Overwritten on every `yarn nitrogen` run.

3. **Native implementations** — extend the generated spec  
   - `ios/nitro/` — Swift classes  
   - `android/src/main/java/com/margelo/nitro/a11ynitro/` — Kotlin classes

## Development setup

This project is a monorepo managed with [Yarn workspaces](https://yarnpkg.com/features/workspaces). You cannot use `npm` without manually migrating.

Requires the Node.js version specified in [`.nvmrc`](./.nvmrc).

```sh
yarn          # install all workspace dependencies
yarn nitrogen # generate Nitro boilerplate — required before first build
```

> **Re-run `yarn nitrogen`** any time you modify a `*.nitro.ts` spec file or `nitro.json`. The example app will not build without up-to-date generated files.

## Running the example app

The example app in `example/` is linked to the local library source, so JS changes are reflected immediately. Native changes require a rebuild.

```sh
yarn example start    # start Metro
yarn example ios      # build and run on iOS
yarn example android  # build and run on Android
```

To verify the app is running on the New Architecture, look for this in Metro output:

```
Running "A11yNitroExample" with {"fabric":true,"initialProps":{"concurrentRoot":true},"rootTag":1}
```

### Editing native code

**iOS** — open `example/ios/A11yNitroExample.xcworkspace` in Xcode. Source files are under `Pods > Development Pods > react-native-a11y-nitro`.

**Android** — open `example/android` in Android Studio. Source files are under `react-native-a11y-nitro` in the Android tree.

## Modifying the library

### Changing a TypeScript spec

1. Edit `src/nitro/specs/<Name>.nitro.ts`
2. Update the native implementations to match:
   - `ios/nitro/.../<Name>.swift`
   - `android/src/main/java/com/margelo/nitro/a11ynitro/<Name>.kt`
3. Run `yarn nitrogen` to regenerate platform boilerplate

### Adding a new module or view

1. Create `src/nitro/specs/<Name>.nitro.ts`
2. Register it in `nitro.json` under `autolinking`
3. Create native stubs extending the generated spec
4. Run `yarn nitrogen`

See [`docs/claude.nitro.md`](docs/claude.nitro.md) for the full Nitro reference.

## Scripts

| Command | Description |
|---|---|
| `yarn` | Install dependencies |
| `yarn nitrogen` | Generate Nitro boilerplate from spec files |
| `yarn typecheck` | TypeScript type check |
| `yarn lint` | ESLint check |
| `yarn lint --fix` | Auto-fix lint errors |
| `yarn test` | Run Jest tests |
| `yarn prepare` | Build library to `/lib` |
| `yarn example start` | Start Metro for the example app |
| `yarn example ios` | Build and run example on iOS |
| `yarn example android` | Build and run example on Android |

## Commit message convention

We follow the [Conventional Commits](https://www.conventionalcommits.org/en) specification, enforced by pre-commit hooks:

- `feat:` — new feature
- `fix:` — bug fix
- `refactor:` — code change with no functional difference
- `docs:` — documentation only
- `test:` — adding or updating tests
- `chore:` — tooling, config, or build changes

## Sending a pull request

- Keep pull requests focused on a single change.
- Verify linters and tests pass (`yarn lint`, `yarn typecheck`, `yarn test`).
- For API or implementation changes, open an issue to discuss with maintainers first.
- Follow the pull request template when opening a PR.

> **First pull request?** Check out [How to Contribute to an Open Source Project on GitHub](https://app.egghead.io/playlists/how-to-contribute-to-an-open-source-project-on-github).

## Publishing

We use [release-it](https://github.com/release-it/release-it) to handle versioning, tags, and releases:

```sh
yarn release
```
