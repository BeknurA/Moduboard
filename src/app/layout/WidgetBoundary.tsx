import { Component, type ReactNode } from 'react';

interface WidgetBoundaryProps {
  children: ReactNode;
}

/**
 * Contains a crash of one widget. Pages have their own error pages in the router,
 * but a widget sits in the shell, where an error would take every page down.
 */
export class WidgetBoundary extends Component<WidgetBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
