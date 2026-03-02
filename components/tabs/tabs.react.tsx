/**
 * NL Design System — Tabs React wrapper
 *
 * Wraps the `<nl-tabs>` Stencil Web Component with a typed React interface.
 *
 * Usage:
 *   <NlTabs
 *     tabs={[
 *       { id: 'overview', label: 'Overview' },
 *       { id: 'details', label: 'Details' },
 *       { id: 'contact', label: 'Contact', disabled: true },
 *     ]}
 *     defaultSelectedIndex={0}
 *   >
 *     <div slot="overview">Overview content here</div>
 *     <div slot="details">Details content here</div>
 *   </NlTabs>
 */

import React, { useRef, useEffect } from 'react';

export interface TabItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface NlTabsProps {
  /** Tab definitions. */
  tabs: TabItem[];
  /** Index of the initially selected tab. */
  defaultSelectedIndex?: number;
  /** Children are rendered as named slots matching each tab's `id`. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
  /** Inline style overrides. */
  style?: React.CSSProperties;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'nl-tabs': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          'default-selected-index'?: number;
        },
        HTMLElement
      >;
    }
  }
}

export const NlTabs: React.FC<NlTabsProps> = ({
  tabs,
  defaultSelectedIndex = 0,
  children,
  className,
  style,
}) => {
  const ref = useRef<HTMLElement>(null);

  // Pass the tabs array to the Web Component via property (not attribute)
  useEffect(() => {
    if (ref.current) {
      (ref.current as any).tabs = tabs;
      (ref.current as any).defaultSelectedIndex = defaultSelectedIndex;
    }
  }, [tabs, defaultSelectedIndex]);

  return (
    <nl-tabs
      ref={ref}
      default-selected-index={defaultSelectedIndex}
      class={className}
      style={style}
    >
      {children}
    </nl-tabs>
  );
};

NlTabs.displayName = 'NlTabs';
