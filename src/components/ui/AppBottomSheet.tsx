import { Overlay, type OverlayProps } from "./internal/Overlay";

export type AppBottomSheetProps = OverlayProps;

export function AppBottomSheet(props: AppBottomSheetProps) {
  return <Overlay {...props} placement="bottom" />;
}
