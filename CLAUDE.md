# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

`react-native-a11y-nitro` is a React Native accessibility toolkit built with [React Nitro Modules](https://nitro.margelo.com). It provides announcement control and enhanced native views for screen reader/keyboard accessibility, with cross-platform support (iOS and Android) via a type-safe TypeScript API backed by native Swift/Kotlin implementations.

## Commands

```bash
# Setup
yarn                  # Install all workspace dependencies (required before anything else)
yarn nitrogen         # Generate boilerplate from .nitro.ts files — MUST re-run when .nitro.ts changes

# Development
yarn lint             # ESLint check
yarn lint --fix       # Auto-fix lint errors
yarn typecheck        # TypeScript type check
yarn test             # Run Jest tests
yarn test --watch     # Run tests in watch mode
yarn prepare          # Build library to /lib (runs bob build)

# Example app
yarn example start    # Start Metro packager
yarn example android  # Build and run on Android
yarn example ios      # Build and run on iOS
```

## Architecture

### Nitro Modules pattern

See [`docs/claude.nitro.md`](docs/claude.nitro.md) for full Nitro reference — type system, Hybrid Objects, Hybrid Views, and project conventions (spec location, 3-layer architecture, adding/modifying modules).

### Public JS API

`src/index.tsx` instantiates the hybrid object via `NitroModules.createHybridObject<A11yNitro>('A11yNitro')` and exports the public API functions.

### Build output

`yarn prepare` (via `react-native-builder-bob`) produces `/lib` with:
- `commonjs/` — CJS build
- `module/` — ESM build
- `typescript/` — Type declarations

### Monorepo structure

- Root — library source and config
- `example/` — Expo app demonstrating the library (separate Yarn workspace)
- `nitrogen/` — Auto-generated Nitro boilerplate (do not edit manually)

## Key configuration files

- `nitro.json` — C++ namespace (`a11ynitro`), iOS module name, Android package config
- `A11yNitro.podspec` — iOS CocoaPods spec, links to nitrogen-generated autolinking
- `android/build.gradle` — Kotlin 2.0, min SDK 24, target SDK 36
- `android/CMakeLists.txt` — C++ build config for Android JNI layer
- `turbo.json` — Turborepo tasks with caching for `build:android` and `build:ios`

## Conventions

See [`docs/claude.nitro.md`](docs/claude.nitro.md) for Nitro-specific conventions (spec file location, adding/modifying modules and views).

## Commit conventions

Uses commitlint — commit messages must follow Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`). Pre-commit hooks enforce this via lefthook.
