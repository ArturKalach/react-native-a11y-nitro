# Nitro Modules — Claude Reference

This file provides guidance for Claude Code when working with [React Native Nitro Modules](https://nitro.margelo.com).

---

## Project conventions (react-native-a11y-nitro)

### Spec file location

All `.nitro.ts` spec files must live in `src/nitro/<ModuleName>.nitro.ts`, not directly in `src/`. This keeps codegen targets predictable and separates type declarations from runtime exports (`src/index.tsx`).

### 3-layer architecture

Every Nitro module follows this structure:

1. **TypeScript spec** — `src/nitro/<Name>.nitro.ts`
   Declares the `HybridObject` or `HybridView` interface. This is the single source of truth. After any edit, run `yarn nitrogen`.

2. **Generated specs** — `nitrogen/generated/` (do not edit manually)
   - `nitrogen/generated/ios/` — Swift protocol + autolinking Ruby script
   - `nitrogen/generated/android/` — Kotlin spec + autolinking Gradle script

3. **Native implementations** — extend the generated spec:
   - `ios/<Name>.swift` — Swift class extending `Hybrid<Name>Spec`
   - `android/src/main/java/com/margelo/nitro/a11ynitro/<Name>.kt` — Kotlin class extending `Hybrid<Name>Spec`
   - `android/src/main/cpp/cpp-adapter.cpp` — JNI binding for the Android C++ layer

### Adding a new module or view

Follow this sequence exactly:

1. Create `src/nitro/<Name>.nitro.ts` — the TypeScript spec (`HybridObject` or `HybridView`)
2. Register it in `nitro.json` under `autolinking` with matching `swift`/`kotlin` class names
3. Create native stubs extending the generated spec:
   - `ios/<Name>.swift` extending `Hybrid<Name>Spec`
   - `android/src/main/java/com/margelo/nitro/a11ynitro/<Name>.kt` extending `Hybrid<Name>Spec`
4. Run `yarn nitrogen` to generate platform boilerplate

### Modifying an existing module or view

Follow this sequence exactly:

1. Confirm the component is registered in `nitro.json` under `autolinking`
2. Update `src/nitro/<Name>.nitro.ts`, then update both native implementations to match:
   - `ios/<Name>.swift`
   - `android/src/main/java/com/margelo/nitro/a11ynitro/<Name>.kt`
3. Run `yarn nitrogen` to regenerate platform boilerplate

---

## Code Generation

Run `yarn nitrogen` to regenerate native bindings whenever a `.nitro.ts` spec or `nitro.json` changes. Never edit files in `nitrogen/generated/` manually — they are overwritten on each run.

---

## Hybrid Objects

A Hybrid Object is a native object callable from JavaScript. It can expose methods and properties (get/set) implemented in Swift, Kotlin, or C++.

### TypeScript declaration

```ts
import type { HybridObject } from 'react-native-nitro-modules'

export interface Math extends HybridObject<{
  ios: 'swift'
  android: 'kotlin'
}> {
  readonly pi: number
  add(a: number, b: number): number
}
```

### Usage in JS

```ts
import { NitroModules, getHybridObjectConstructor } from 'react-native-nitro-modules'

// Option 1 — factory function
const math = NitroModules.createHybridObject<Math>('Math')
const result = math.add(5, 7) // 12

// Option 2 — constructor + instanceof support
const HybridMath = getHybridObjectConstructor<Math>('Math')
const math2 = new HybridMath()
const isMath = math2 instanceof HybridMath // true
```

### Base API (available on every Hybrid Object)

| Member | Description |
|---|---|
| `name` | Object name, e.g. `"Math"` |
| `toString()` | Returns `"[HybridObject Math]"` |
| `equals(other)` | Reference equality check |
| `dispose()` | Eagerly release native memory. Use only in performance-critical paths; the JS GC handles cleanup automatically. |

### Native implementations

**Swift**
```swift
class HybridMath: HybridMathSpec {
  var pi: Double { Double.pi }
  func add(a: Double, b: Double) -> Double { a + b }
}
```

**Kotlin**
```kotlin
package com.margelo.nitro.math
import com.margelo.nitro.core.*

class HybridMath: HybridMathSpec() {
  override val pi: Double get() = Double.PI
  override fun add(a: Double, b: Double): Double = a + b
}
```

### Inheritance

Hybrid Objects support inheritance and shared interfaces.

```ts
// Extending another HybridObject
interface Media extends HybridObject<{ ios: 'swift'; android: 'kotlin' }> {
  readonly width: number
  readonly height: number
  saveToFile(): Promise<void>
}
interface Image extends HybridObject<{ ios: 'swift'; android: 'kotlin' }>, Media {
  readonly format: 'jpg' | 'png'
}

// Sharing a plain interface
interface MediaBase {
  readonly width: number
  readonly height: number
}
interface Image extends HybridObject<{ ios: 'swift'; android: 'kotlin' }>, MediaBase {}
interface Video extends HybridObject<{ ios: 'swift'; android: 'kotlin' }>, MediaBase {}
```

### Hybrid Objects that return other Hybrid Objects

```ts
interface Image extends HybridObject<{ ios: 'swift'; android: 'kotlin' }> {
  readonly width: number
  readonly height: number
  saveToFile(path: string): Promise<void>
}

interface ImageFactory extends HybridObject<{ ios: 'swift'; android: 'kotlin' }> {
  loadImageFromWeb(path: string): Promise<Image>
  loadImageFromFile(path: string): Image
  loadImageFromResources(name: string): Image
}
```

---

## Hybrid Views

Hybrid Views are React Native views backed by a Nitro C++ ShadowNode. They use Fabric for rendering but Nitro for prop parsing — making them more lightweight and flexible than standard Fabric views.

### 1. TypeScript declaration

```ts
import type { HybridView, HybridViewProps, HybridViewMethods } from 'react-native-nitro-modules'

export interface CameraProps extends HybridViewProps {
  enableFlash: boolean
}
export interface CameraMethods extends HybridViewMethods {}

export type CameraView = HybridView<CameraProps, CameraMethods>
```

### 2. Code generation

```bash
yarn nitrogen
```

This generates a C++ ShadowNode, Swift/Kotlin interface specs, and a `CameraViewConfig.json` required by Fabric.

### 3. Native implementation

**Swift**
```swift
class HybridCameraView: HybridCameraViewSpec {
  var enableFlash: Bool = false
  var view: UIView = UIView()
}
```

**Kotlin**
```kotlin
class HybridCameraView(val context: ThemedReactContext): HybridCameraViewSpec() {
  override var enableFlash: Boolean = false
  override val view: View = View(context)
}
```

### 4. Autolink in `nitro.json`

```json
{
  "autolinking": {
    "CameraView": {
      "ios": { "language": "swift", "implementationClassName": "HybridCameraView" },
      "android": { "language": "kotlin", "implementationClassName": "HybridCameraView" }
    }
  }
}
```

### 4a. Android: register the ViewManager

```kotlin
class CameraPackage: BaseReactPackage() {
  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
    listOf(HybridCameraViewManager())
}
```

### 5. JS component

```ts
import { getHostComponent } from 'react-native-nitro-modules'
import CameraViewConfig from '../nitrogen/generated/shared/json/CameraViewConfig.json'

export const Camera = getHostComponent<CameraProps, CameraMethods>(
  'Camera',
  () => CameraViewConfig
)
```

### Props

Any Nitro-supported type can be a prop — including custom interfaces, `ArrayBuffer`, and other Hybrid Objects.

#### Optional props

Nitro is strictly type-safe and null-safe — TypeScript is the single source of truth. Marking a prop optional with `?` maps cleanly to native nullable types on every platform:

```ts
export interface MyViewProps extends HybridViewProps {
  onFocus?: () => void       // optional callback
  label?: string             // optional string
}
```

| TypeScript | C++ | Swift | Kotlin |
|---|---|---|---|
| `prop?: () => void` | `std::optional<std::function<void()>>` | `(() -> Void)?` | `(() -> Unit)?` |
| `prop?: string` | `std::optional<std::string>` | `String?` | `String?` |
| `prop?: number` | `std::optional<double>` | `Double?` | `Double?` |

Native stubs should initialize optional props to `nil` / `null`:

**Swift**
```swift
var onFocus: (() -> Void)? = nil
var label: String? = nil
```

**Kotlin**
```kotlin
override var onFocus: (() -> Unit)? = null
override var label: String? = null
```

```ts
export interface Image extends HybridObject<{ ios: 'swift' }> {
  readonly width: number
  readonly height: number
  save(): Promise<string>
}

export interface ImageProps extends HybridViewProps {
  image: Image
}
export type ImageView = HybridView<ImageProps>
```

### Thread safety

- Props set via React render → UI Thread.
- Props set via `hybridRef` or from native code → may arrive on any thread.

You are responsible for ensuring thread safety in your native implementation.

### Batching prop updates

Override `beforeUpdate()` and `afterUpdate()` to batch multiple prop changes:

**Swift**
```swift
class HybridCameraView: HybridCameraViewSpec {
  var view: UIView = UIView()
  func beforeUpdate() {}
  func afterUpdate() {}
}
```

**Kotlin**
```kotlin
class HybridCameraView(context: ThemedReactContext): HybridCameraViewSpec() {
  override val view: View = View(context)
  override fun beforeUpdate() {}
  override fun afterUpdate() {}
}
```

### Callbacks must be wrapped

Wrap callback props with `callback()` to ensure correct JS thread dispatch:

```tsx
// Without wrapping — may crash or misbehave
<Camera onCaptured={(i) => console.log(i)} />

// Correct
<Camera onCaptured={callback((i) => console.log(i))} />
```

### View recycling

Implement `RecyclableView` to allow Nitro to reuse view instances for better performance:

**Swift**
```swift
import NitroModules
class HybridMyView: HybridMyViewSpec, RecyclableView {
  func prepareForRecycle() {}
}
```

**Kotlin**
```kotlin
import com.margelo.nitro.views.RecyclableView
class HybridMyView: HybridMyViewSpec(), RecyclableView {
  override fun prepareForRecycle() {}
}
```

---

## Type System

Nitro uses a statically-defined, null-safe type mapping between JS, C++, Swift, and Kotlin.

| JS Type | C++ | Swift | Kotlin |
|---|---|---|---|
| `number` | `double` / `int` / `float` | `Double` | `Double` |
| `boolean` | `bool` | `Bool` | `Boolean` |
| `string` | `std::string` | `String` | `String` |
| `bigint` (Int64) | `int64_t` | `Int64` | `Long` |
| `bigint` (UInt64) | `uint64_t` | `UInt64` | `ULong` |
| `T[]` | `std::vector<T>` | `[T]` | `Array<T>` / `PrimitiveArray` |
| `T?` | `std::optional<T>` | `T?` | `T?` |
| `null` | `NullType` | `NullType` | `NullType` |
| `[A, B, ...]` | `std::tuple<A, B, ...>` | `(A, B)` 🟡 | ❌ not supported |
| `A \| B \| ...` | `std::variant<A, B, ...>` | `Variant_A_B_C` | `Variant_A_B_C` |
| `(T...) => void` | `std::function<void(T...)>` | `@escaping (T...) -> Void` | `(T...) -> Unit` |
| `(T...) => R` | `std::function<shared_ptr<Promise<R>>(T...)>` | `@escaping (T...) -> Promise<R>` | `(T...) -> Promise<R>` |
| `Sync<(T...) => R>` | `std::function<R(T...)>` | `@escaping (T...) -> R` | `(T...) -> R` |
| `Record<string, T>` | `std::unordered_map<std::string, T>` | `Dictionary<String, T>` | `Map<String, T>` |
| `Error` | `std::exception_ptr` | `Error` | `Throwable` |
| `Promise<T>` | `std::shared_ptr<Promise<T>>` | `Promise<T>` | `Promise<T>` |
| `AnyMap` | `std::shared_ptr<AnyMap>` | `AnyMap` | `AnyMap` |
| `ArrayBuffer` | `std::shared_ptr<ArrayBuffer>` | `ArrayBuffer` | `ArrayBuffer` |
| `Date` | `std::chrono::system_clock::time_point` | `Date` | `java.time.Instant` |
| any `HybridObject` | `std::shared_ptr<HybridObject>` | `HybridObject` | `HybridObject` |
| any `interface` | `struct T` | `struct T` | `data class T` |
| any `enum` | `enum T` | `enum T` | `enum T` |
| any `union` | `enum T` | `enum T` | `enum T` |

---

## `nitro.json` Configuration

Place `nitro.json` at the root of the Nitro Module. It configures namespaces and autolinking.

```json
{
  "$schema": "https://nitro.margelo.com/nitro.schema.json",
  "cxxNamespace": ["myNamespace"],
  "ios": {
    "iosModuleName": "MyModule"
  },
  "android": {
    "androidNamespace": ["com", "margelo", "nitro", "mymodule"],
    "androidCxxLibName": "MyModule"
  },
  "autolinking": {
    "Math": {
      "all": {
        "language": "c++",
        "implementationClassName": "HybridMath"
      }
    },
    "A11yNitro": {
      "ios": { "language": "swift", "implementationClassName": "HybridA11yNitro" },
      "android": { "language": "kotlin", "implementationClassName": "HybridA11yNitro" }
    },
    "A11yViewNitro": {
      "ios": { "language": "swift", "implementationClassName": "HybridA11yViewNitro" },
      "android": { "language": "kotlin", "implementationClassName": "HybridA11yViewNitro" }
    }
  },
  "ignorePaths": ["**/node_modules"],
  "gitAttributesGeneratedFlag": true
}
```

### `autolinking` key rules

- Use `"all"` when implementing in C++ (same class for all platforms).
- Use `"ios"` / `"android"` keys when implementations differ per platform (Swift/Kotlin).
- The `implementationClassName` must exactly match the native class name.
- After any change to `autolinking`, run `yarn nitrogen` to regenerate binding glue.
