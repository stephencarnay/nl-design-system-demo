/**
 * NL Design System — Date Picker React wrapper
 *
 * Usage:
 *   import { NlDatePicker } from '@nl-design-system/date-picker-react';
 *
 *   <NlDatePicker
 *     label="Geboortedatum"
 *     value={date}
 *     min="1900-01-01"
 *     max={todayIso}
 *     onNlChange={iso => setDate(iso)}
 *   />
 *
 * Typically wrapped in NlFormField for label, description, and error display.
 */

import React, { useEffect, useRef } from 'react';

export interface NlDatePickerProps {
  /** Accessible label (rendered by Form Field, passed here for context). */
  label?: string;
  /** Selected date as ISO string (YYYY-MM-DD). */
  value?: string | null;
  /** Minimum selectable date (YYYY-MM-DD). */
  min?: string;
  /** Maximum selectable date (YYYY-MM-DD). */
  max?: string;
  /** Called when the value changes. Receives ISO string or null when cleared. */
  onNlChange?: (iso: string | null) => void;
  className?: string;
  style?: React.CSSProperties;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'nl-date-picker': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          label?: string;
          value?: string;
          min?: string;
          max?: string;
        },
        HTMLElement
      >;
    }
  }
}

export const NlDatePicker: React.FC<NlDatePickerProps> = ({
  label = '',
  value,
  min,
  max,
  onNlChange,
  className,
  style,
}) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handler = (e: Event) =>
      onNlChange?.((e as CustomEvent<string | null>).detail);
    el.addEventListener('nlChange', handler);
    return () => el.removeEventListener('nlChange', handler);
  }, [onNlChange]);

  return (
    <nl-date-picker
      ref={ref}
      label={label}
      value={value ?? undefined}
      min={min}
      max={max}
      class={className}
      style={style}
    />
  );
};

NlDatePicker.displayName = 'NlDatePicker';
