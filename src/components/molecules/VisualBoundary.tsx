import { Component } from "react";
import type { ReactNode } from "react";

interface VisualBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onFailure?: () => void;
}
interface VisualBoundaryState {
  failed: boolean;
}

/** Decorative rendering can fail while the semantic content remains usable. */
export default class VisualBoundary extends Component<
  VisualBoundaryProps,
  VisualBoundaryState
> {
  state: VisualBoundaryState = { failed: false };
  static getDerivedStateFromError(): VisualBoundaryState {
    return { failed: true };
  }
  componentDidCatch(): void {
    this.props.onFailure?.();
  }
  render(): ReactNode {
    return this.state.failed
      ? (this.props.fallback ?? null)
      : this.props.children;
  }
}
