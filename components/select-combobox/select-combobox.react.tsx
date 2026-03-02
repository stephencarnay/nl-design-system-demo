/**
 * NL Design System — Select Combobox React wrapper
 *
 * Usage:
 *   import { NlSelectCombobox } from '@nl-design-system/select-combobox-react';
 *
 *   const gemeenten = [
 *     { value: 'amsterdam', label: 'Amsterdam' },
 *     { value: 'rotterdam', label: 'Rotterdam' },
 *     // ...
 *   ];
 *
 *   <NlSelectCombobox
 *     options={gemeenten}
 *     value={selectedGemeente}
 *     placeholder="Kies uw gemeente..."
 *     onNlChange={value => setGemeente(value)}
 *   />
 */

import React, { useEffect, useRef } from 'react';

export interface SelectComboboxOption {
  value: string;
  label: string;
  description?: string;
}

export interface NlSelectComboboxProps {
  /** All selectable options. */
  options?: SelectComboboxOption[];
  /** Currently selected value. */
  value?: string | null;
  /** Input placeholder text. */
  placeholder?: string;
  /** Called when the selection changes. Receives value string or null when cleared. */
  onNlChange?: (value: string | null) => void;
  className?: string;
  style?: React.CSSProperties;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'nl-select-combobox': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          value?: string;
          placeholder?: string;
        },
        HTMLElement
      >;
    }
  }
}

export const NlSelectCombobox: React.FC<NlSelectComboboxProps> = ({
  options = [],
  value,
  placeholder = 'Zoeken of kiezen…',
  onNlChange,
  className,
  style,
}) => {
  const ref = useRef<HTMLElement>(null);

  // Pass options array via property (not attribute — objects can't be serialised)
  useEffect(() => {
    if (ref.current) (ref.current as any).options = options;
  }, [options]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handler = (e: Event) =>
      onNlChange?.((e as CustomEvent<string | null>).detail);
    el.addEventListener('nlChange', handler);
    return () => el.removeEventListener('nlChange', handler);
  }, [onNlChange]);

  return (
    <nl-select-combobox
      ref={ref}
      value={value ?? undefined}
      placeholder={placeholder}
      class={className}
      style={style}
    />
  );
};

NlSelectCombobox.displayName = 'NlSelectCombobox';
