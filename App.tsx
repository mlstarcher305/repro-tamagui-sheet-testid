import { config } from '@tamagui/config/v3';
import { useState } from 'react';
import { Button, createTamagui, Sheet, TamaguiProvider, Text, YStack } from 'tamagui';

const tamaguiConfig = createTamagui(config);

/**
 * Two Tamagui Buttons, both with a testID:
 *
 * - "button-outside-sheet" (regular screen content) — its testID surfaces as an
 *   accessibilityIdentifier on iOS as expected.
 * - "button-inside-sheet" (inside a modal Sheet's Frame) — its testID does NOT
 *   surface as an accessibilityIdentifier; only the visible label text is
 *   exposed to XCUITest-based tools.
 *
 * Verify by opening the sheet and dumping the XCUITest hierarchy (e.g. with
 * `maestro hierarchy` or an XCUITest `debugDescription`): the outside button's
 * identifier is present, the inside button's identifier is absent.
 */
export default function App() {
  const [open, setOpen] = useState(false);

  return (
    <TamaguiProvider config={tamaguiConfig} defaultTheme="light">
      <YStack flex={1} justifyContent="center" padding="$4" gap="$4" backgroundColor="$background">
        <Button testID="button-outside-sheet" onPress={() => setOpen(true)}>
          Open sheet
        </Button>

        <Sheet
          modal
          open={open}
          onOpenChange={setOpen}
          snapPointsMode="fit"
          dismissOnSnapToBottom
          animation="quick">
          <Sheet.Overlay />
          <Sheet.Handle />
          <Sheet.Frame padding="$4" gap="$4">
            <Text>Sheet content</Text>
            <Button testID="button-inside-sheet" onPress={() => setOpen(false)}>
              Inside sheet
            </Button>
          </Sheet.Frame>
        </Sheet>
      </YStack>
    </TamaguiProvider>
  );
}
