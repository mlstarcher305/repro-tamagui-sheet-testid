import { defaultConfig } from '@tamagui/config/v4';
import { forwardRef, useState } from 'react';
import {
  Button,
  createTamagui,
  Sheet,
  styled,
  TamaguiElement,
  TamaguiProvider,
  Text,
  YStack,
} from 'tamagui';

// v4 defaultConfig — the current config format for tamagui 2.0.0-rc.0.
const tamaguiConfig = createTamagui(defaultConfig);

// A `styled(Button)` wrapped in `forwardRef` — this is the shape of the app's
// own button component (Kippy's `KButton`). The question is whether `testID`
// survives this wrapper into the native accessibility tree when rendered
// inside a Sheet portal.
const StyledButton = styled(Button, {});
const WrappedButton = forwardRef<TamaguiElement, React.ComponentProps<typeof StyledButton>>(
  function WrappedButton(props, ref) {
    return <StyledButton ref={ref} {...props} />;
  },
);

/**
 * Probes whether a Tamagui Button's `testID` surfaces as an iOS
 * `accessibilityIdentifier` depending on (a) whether it's inside a modal Sheet
 * portal and (b) whether it's a plain `Button` vs a `forwardRef(styled(Button))`
 * wrapper (the shape of a typical app button component).
 *
 * Buttons (each with a distinct testID):
 *   - button-outside-sheet         : plain Button, regular screen content
 *   - button-inside-sheet-plain    : plain Button, inside the Sheet
 *   - button-inside-sheet-wrapped  : forwardRef(styled(Button)), inside the Sheet
 *
 * Open the sheet and dump the XCUITest hierarchy (`maestro hierarchy`) to see
 * which identifiers are exposed.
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
            <Button testID="button-inside-sheet-plain" onPress={() => setOpen(false)}>
              Inside sheet (plain Button)
            </Button>
            <WrappedButton testID="button-inside-sheet-wrapped" onPress={() => setOpen(false)}>
              Inside sheet (wrapped Button)
            </WrappedButton>
          </Sheet.Frame>
        </Sheet>
      </YStack>
    </TamaguiProvider>
  );
}
