/**
 * NL Design System — Calendar React wrapper
 *
 * Usage:
 *   import { NlCalendar } from '@nl-design-system/calendar-react';
 *
 *   <NlCalendar
 *     value={selectedDate}  // ISO string YYYY-MM-DD
 *     min="2024-01-01"
 *     max="2026-12-31"
 *     onNlChange={iso => setSelectedDate(iso)}
 *   />
 */

import React, { useEffect, useRef } from 'react';

export interface NlCalendarProps {
  /** Selected date as ISO string (YYYY-MM-DD). */
  value?: string;
  /** Minimum selectable date (YYYY-MM-DD). */
  min?: string;
  /** Maximum selectable date (YYYY-MM-DD). */
  max?: string;
  /** Called when a date is selected. Receives ISO date string. */
  onNlChange?: (iso: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'nl-calendar': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          value?: string;
          min?: string;
          max?: string;
        },
        HTMLElement
      >;
    }
  }
}

export const NlCalendar: React.FC<NlCalendarProps> = ({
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
    const handler = (e: Event) => onNlChange?.((e as CustomEvent<string>).detail);
    el.addEventListener('nlChange', handler);
    return () => el.removeEventListener('nlChange', handler);
  }, [onNlChange]);

  return (
    <nl-calendar
      ref={ref}
      value={value}
      min={min}
      max={max}
      class={className}
      style={style}
    />
  );
};

NlCalendar.displayName = 'NlCalendar';
