# react-native-a11y-nitro

A React Native accessibility toolkit built with [Nitro Modules](https://nitro.margelo.com). Solves platform-level accessibility gaps that can't be addressed from JavaScript alone.

| iOS | Android |
|--|--|
| <img src="/.github/images/ios_example.png" height="500" /> | <img src="/.github/images/android_example.png" height="500" /> |


## Features

- **Optimistic `accessibilityValue`** — intercepts VoiceOver's query on the native side and returns the predicted value before React re-renders. Provide `accessibilityValueHandler` to control the prediction.

- **Optimistic `accessibilityState`** — same fix for `accessibilityState` (checked, busy, expanded, …). Default behavior toggles `checked` on activate. Provide `accessibilityStateHandler` to override, or rely on the built-in toggle for checkboxes and radios.

> Fixes [react-native#35774](https://github.com/facebook/react-native/issues/35774). On Android, TalkBack waits for the updated value regardless of render time — no fix needed there.

## Planned

- **Physical keyboard** — focus management and keyboard shortcut handling
- **Screen reader detection** — reactive VoiceOver / TalkBack status
- **Announcements** — cross-platform announcement API with queuing control

## Installation

```sh
npm install react-native-a11y-nitro react-native-nitro-modules
```

> `react-native-nitro-modules` is a required peer dependency — this library is built on [Nitro Modules](https://nitro.margelo.com/).

Requires **New Architecture** (Fabric + JSI).

## Usage

### Optimistic state and value

**Enabled by default** — no configuration needed.

When VoiceOver activates an element (double-tap, swipe-up/down), it queries `accessibilityState` and `accessibilityValue` immediately, before React has re-rendered. Without intervention, VoiceOver reads the _old_ value.

`react-native-a11y-nitro` intercepts that query on the native side and returns the predicted next state/value immediately, so the announcement is always correct.

- **Optimistic state** — predicts `checked`, `busy`, `expanded`, etc. Default toggles `checked` on activate. Override with `accessibilityStateHandler`.
- **Optimistic value** — predicts the `accessibilityValue` text string. No default; provide `accessibilityValueHandler` to enable.

See [Disabling optimistic state](#disabling-optimistic-state) to opt out per-view or globally.

---

### Default behavior

Optimistic state works **without any wrapping** — just install the library and it applies to all accessible elements automatically.

Default `checked` toggle when VoiceOver activates an element:

| Current | After activation |
|---|---|
| `false` / `'unchecked'` | `'checked'` |
| `true` / `'checked'` | `'unchecked'` |
| `'mixed'` | `'checked'` |

> Radios are excluded — activating a radio always announces `'checked'` regardless of current state.

### `<A11yView>`

Use `<A11yView>` when you need to customize or disable the default behavior for a specific element. It accepts `accessibilityStateHandler`, `accessibilityValueHandler`, and `isOptimisticEnabled`.

---

### `accessibilityStateHandler`

Defines the predicted `accessibilityState` for a given action. Receives the action `reason` and the current state, returns the next state. Runs **before** `onAccessibilityAction`.

| `reason` | Trigger |
|---|---|
| `"activate"` | VoiceOver double-tap |
| `"increment"` | VoiceOver swipe-up on `adjustable` |
| `"decrement"` | VoiceOver swipe-down on `adjustable` |

```tsx
<A11yView
  accessibilityStateHandler={callback((_reason, state) => ({ ...state, busy: true }))}
>
  <Pressable accessible accessibilityRole="button" accessibilityState={{ busy }} onPress={run}>
    <Text>{busy ? 'Loading…' : 'Submit'}</Text>
  </Pressable>
</A11yView>
```

---

### `accessibilityValueHandler`

Provides the predicted `accessibilityValue` text based on the action `reason`. Use alongside `accessibilityStateHandler` for full adjustable control coverage.

```tsx
const MIN = 0, MAX = 100, STEP = 10;

<A11yView
  accessibilityValueHandler={callback((reason) => {
    if (reason === 'increment') return `${Math.min(ref.current + STEP, MAX)}%`;
    if (reason === 'decrement') return `${Math.max(ref.current - STEP, MIN)}%`;
    return `${ref.current}%`;
  })}
  accessibilityStateHandler={callback((reason, state) => {
    const next = reason === 'increment'
      ? Math.min(ref.current + STEP, MAX)
      : Math.max(ref.current - STEP, MIN);
    return { ...state, disabled: next <= MIN || next >= MAX };
  })}
>
  <Pressable
    accessible
    accessibilityRole="adjustable"
    accessibilityLabel="Volume"
    accessibilityValue={{ min: MIN, max: MAX, now: value, text: `${value}%` }}
    onAccessibilityAction={(e) => {
      if (e.nativeEvent.actionName === 'increment') change(Math.min(ref.current + STEP, MAX));
      else if (e.nativeEvent.actionName === 'decrement') change(Math.max(ref.current - STEP, MIN));
    }}
  >
    <Text>{value}%</Text>
  </Pressable>
</A11yView>
```

---

### Disabling optimistic state

Per-view — pass `isOptimisticEnabled={false}`:

```tsx
<A11yView isOptimisticEnabled={false}>...</A11yView>
```

Globally — useful in tests or when your app manages state synchronously:

```ts
import { A11yConfig } from 'react-native-a11y-nitro';

A11yConfig.disableOptimisticState();
A11yConfig.enableOptimisticState(); // re-enable
```

## API

### `<A11yView>`

A transparent wrapper view. Place it as the direct parent of the accessible element you want to enhance.

| Prop | Type | Default | Description |
|---|---|---|---|
| `accessibilityValueHandler` | `Sync<(reason: string) => string>` | — | Return the predicted `accessibilityValue` text for a given action. Overrides the default. |
| `accessibilityStateHandler` | `Sync<(reason: string, state: A11yState) => A11yState>` | — | Return the predicted `accessibilityState` for a given action. Overrides the default toggle. |
| `isOptimisticEnabled` | `boolean` | `true` | Opt this view out of optimistic state by passing `false`. Defaults to `true` when either handler is provided, `false` otherwise. |

### `A11yConfig`

| Method | Description |
|---|---|
| `disableOptimisticState()` | Stops optimistic sessions on all views. |
| `enableOptimisticState()` | Re-enables optimistic sessions (default). |

### `A11yState`

```ts
interface A11yState {
  checked?: 'checked' | 'unchecked' | 'mixed';
  expanded?: boolean;
  busy?: boolean;
  disabled?: boolean;
  selected?: boolean;
}
```

## Contributing

- [Development workflow](CONTRIBUTING.md)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT
