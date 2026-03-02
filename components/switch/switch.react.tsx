/**
 * NL Design System — Switch React wrapper
 *
 * Wraps the `<nl-switch>` Stencil Web Component with a typed React interface.
 * Supports both controlled and uncontrolled usage.
 *
 * Usage (controlled):
 *   const [enabled, setEnabled] = useState(false);
 *   <NlSwitch label="Dark mode" checked={enabled} onChange={setEnabled} />
 *
 * Usage (uncontrolled):
 *   <NlSwitch label="Notifications" defaultChecked />
 */

import React, { useRef, useEffect, useCallback } from 'react';

export interface NlSwitchProps {
  /** Visible label text. */
  label: string;
  /** Controlled checked state. */
  checked?: boolean;
  /** Default checked state for uncontrolled usage. */
  defaultChecked?: boolean;
  /** Called with the new boolean value when the switch is toggled. */
  onChange?: (checked: boolean) => void;
  /** Disables the switch. */
  disabled?: boolean;
  /** Additional CSS class names. */
  className?: string;
  /** Inline style overrides. */
  style?: React.CSSProperties;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'nl-switch': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          label?: string;
          checked?: boolean;
          disabled?: boolean;
        },
        HTMLElement
      >;
    }
  }
}

export const NlSwitch: React.FC<NlSwitchProps> = ({
  label,
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
  className,
  style,
}) => {
  const ref = useRef<HTMLElement>(null);
  const isControlled = checked !== undefined;

  // Sync controlled `checked` prop to the Web Component attribute
  useEffect(() => {
    if (ref.current && isControlled) {
      (ref.current as any).checked = checked;
    }
  }, [checked, isControlled]);

  // Listen to the custom `nlChange` event emitted by the Stencil component
  const handleNlChange = useCallback(
    (event: Event) => {
      const newValue = (event as CustomEvent<boolean>).detail;
      onChange?.(newValue);
    },
    [onChange]
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener('nlChange', handleNlChange);
    return () => el.removeEventListener('nlChange', handleNlChange);
  }, [handleNlChange]);

  return (
    <nl-switch
      ref={ref}
      label={label}
      checked={isControlled ? checked : defaultChecked}
      disabled={disabled}
      class={className}
      style={style}
    />
  );
};

NlSwitch.displayName = 'NlSwitch';
