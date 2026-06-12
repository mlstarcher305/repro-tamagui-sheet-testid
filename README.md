# Repro: Tamagui `Button` `testID` inside a modal `Sheet` does not surface as `accessibilityIdentifier` on iOS

Minimal reproduction for a Tamagui (`2.0.0-rc.0`) bug on iOS (React Native,
Expo SDK 56): a `<Button testID="…">` rendered inside a modal `<Sheet>`'s
`Sheet.Frame` does **not** expose its `testID` as an XCUITest
`accessibilityIdentifier`. The identical Button rendered outside the Sheet
exposes its `testID` fine.

This breaks every XCUITest-based E2E framework (Maestro, Appium, Detox) for
buttons inside sheets — they can only be targeted by visible label text.

## Setup

```sh
npm install
npx expo run:ios
```

## What the app renders

[`App.tsx`](App.tsx):

- `<Button testID="button-outside-sheet">` as regular screen content
- a modal `<Sheet>` containing `<Button testID="button-inside-sheet">` in its
  `Sheet.Frame`

## Steps

1. Launch the app on an iOS simulator.
2. Dump the XCUITest hierarchy (e.g. `maestro hierarchy`, or
   `XCUIApplication().debugDescription`) → `button-outside-sheet` is present
   as an accessibility identifier.
3. Tap "Open sheet", dump the hierarchy again.

## Expected

`button-inside-sheet` appears as an accessibility identifier on the sheet's
button.

## Actual

The button's visible label text ("Inside sheet") is in the tree, but no
element carries the `button-inside-sheet` identifier — the `testID` is lost
somewhere in the Sheet's portal/modal hosting path.

## Environment

- `tamagui@2.0.0-rc.0`, `@tamagui/config@2.0.0-rc.0` (config v3)
- Expo SDK 56 (`expo@56.0.11`), React Native 0.85.3, React 19
- iOS 26.5 simulator (iPhone 17), Xcode 26.5 — also reproduced on iOS 26.1
- New Architecture (SDK 56 default)
