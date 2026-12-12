import { Overlay, type OverlayProps } from "./internal/Overlay";

export type AppModalProps = OverlayProps;

export function AppModal(props: AppModalProps) {
  return <Overlay {...props} placement="center" />;
}
