import { StateContent, type StateContentProps } from "./StateContent";

export type AppEmptyStateProps = StateContentProps;

export function AppEmptyState(props: AppEmptyStateProps) {
  return <StateContent {...props} />;
}
