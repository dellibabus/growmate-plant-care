import { StateContent, type StateContentProps } from "./StateContent";

export type AppErrorStateProps = StateContentProps;

export function AppErrorState(props: AppErrorStateProps) {
  return <StateContent {...props} tone="errorText" alert />;
}
