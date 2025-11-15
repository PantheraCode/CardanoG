import * as React from 'react';

/**
 * Screen Reader Only Component
 * Content that is only visible to screen readers
 */
export interface ScreenReaderOnlyProps {
  children: React.ReactNode;
  as?: React.ElementType;
}

export function ScreenReaderOnly({ children, as: Component = 'span' }: ScreenReaderOnlyProps) {
  return <Component className="sr-only">{children}</Component>;
}
