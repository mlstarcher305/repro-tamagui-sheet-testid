# Investigation: does a Tamagui `Button`'s `testID` surface as an iOS `accessibilityIdentifier` inside a modal `Sheet`?

**Result: YES — it does. The reported "testID is lost inside a Sheet portal"
behavior could NOT be reproduced** on Expo SDK 56 / `tamagui@2.0.0-rc.0` /
iOS 26.5.

This repo started as a minimal reproduction of a suspected Tamagui bug: a
`<Button testID="…">` inside a modal `<Sheet>` was believed not to expose its
`testID` as an XCUITest `accessibilityIdentifier` on iOS (so Maestro/Appium/
Detox couldn't target it by id). Building the minimal case disproved it.

## What the app renders

[`App.tsx`](App.tsx) puts three buttons on screen, each with a distinct
`testID`:

- `button-outside-sheet` — plain `Button`, regular screen content
- `button-inside-sheet-plain` — plain `Button`, inside the Sheet's `Frame`
- `button-inside-sheet-wrapped` — a `forwardRef(styled(Button))` inside the
  Sheet (the shape of a typical app button wrapper, e.g. Kippy's `KButton`)

## Steps

```sh
npm install
npx expo run:ios --configuration Release
maestro test verify.yaml
```

## Result

All three buttons expose their `testID` as an iOS `accessibilityIdentifier`.
The `maestro test verify.yaml` flow passes every assertion, and the full
`maestro hierarchy` dump ([`accessibility-hierarchy.json`](accessibility-hierarchy.json))
contains all three identifiers:

```jsonc
[
  { "resource-id": "button-outside-sheet",        "accessibilityText": "Open sheet" },
  { "resource-id": "button-inside-sheet-plain",   "accessibilityText": "Inside sheet (plain Button)" },
  { "resource-id": "button-inside-sheet-wrapped", "accessibilityText": "Inside sheet (wrapped Button)" }
]
```

So neither being inside a Sheet portal nor being wrapped in
`forwardRef(styled(Button))` strips the `testID`. If a real app still can't
target an in-sheet button by id, the cause is more specific than "Tamagui Sheet
hides testIDs" — likely candidates: a `disabled`/`loading` button state, an
`id` vs `testID` prop mismatch, or additional wrapper layers — and should be
isolated against this working baseline.

### Two setup details (not part of the investigation)

So the minimal app actually runs:

- **`overrides` in `package.json`** pin `react`/`react-dom` to `19.2.3` and
  `@tamagui/web`/`@tamagui/core` to `2.0.0-rc.0`. Without this, `npm install`
  nests a second `react` (tamagui's rc subpackages float to a newer 19.2.x) and
  fragments `@tamagui/web` into dozens of copies, so `createTamagui` and
  `useTheme` end up in different module instances → a `Missing theme` crash.
- **`react-native-safe-area-context`** is a required peer of `@tamagui/sheet`.

## Environment

- `tamagui@2.0.0-rc.0`, `@tamagui/config@2.0.0-rc.0` (v4 `defaultConfig`)
- Expo SDK 56 (`expo@56.0.11`), React Native 0.85.3, React 19.2.3, New Architecture
- iPhone 17 simulator, iOS 26.5, Xcode 26.5 (Release build)
