/**
 * NL Design System — Spinner React wrapper
 *
 * Wraps the `<nl-spinner>` Stencil Web Component with a typed React interface.
 * Usage:
 *   import { NlSpinner } from '@nl-design-system/spinner-react';
 *   <NlSpinner size="lg" label="Submitting form…" />
 */

import React from 'react';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface NlSpinnerProps {
  /** Visual size of the spinner. Defaults to 'md'. */
  size?: SpinnerSize;
  /** Accessible label for screen readers. Defaults to 'Loading'. */
  label?: string;
  /** Additional CSS class names. */
  className?: string;
  /** Inline style overrides (prefer CSS custom properties / tokens). */
  style?: React.CSSProperties;
}

// Declare the custom element for TypeScript JSX
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'nl-spinner': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          size?: SpinnerSize;
          label?: string;
        },
        HTMLElement
      >;
    }
  }
}

export const NlSpinner: React.FC<NlSpinnerProps> = ({
  size = 'md',
  label = 'Loading',
  className,
  style,
}) => {
  return (
    <nl-spinner
      size={size}
      label={label}
      class={className}
      style={style}
    />
  );
};

NlSpinner.displayName = 'NlSpinner';
