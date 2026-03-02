/**
 * NL Design System — Alert Dialog React wrapper
 *
 * Usage:
 *   import { NlAlertDialog } from '@nl-design-system/alert-dialog-react';
 *
 *   <NlAlertDialog
 *     open={isOpen}
 *     heading="Aanvraag intrekken?"
 *     description="Uw aanvraag wordt definitief verwijderd. Dit kan niet ongedaan worden gemaakt."
 *     variant="danger"
 *     confirmLabel="Intrekken"
 *     cancelLabel="Annuleren"
 *     onNlConfirm={() => handleConfirm()}
 *     onNlCancel={() => setOpen(false)}
 *   />
 */

import React, { useEffect, useRef } from 'react';

export type AlertDialogVariant = 'default' | 'warning' | 'danger';

export interface NlAlertDialogProps {
  /** Controls dialog visibility. */
  open?: boolean;
  /** Heading text shown inside the dialog. */
  heading?: string;
  /** Description text explaining the consequence of the action. */
  description?: string;
  /** Label for the confirm button. */
  confirmLabel?: string;
  /** Label for the cancel button. */
  cancelLabel?: string;
  /** Visual tone — affects icon and confirm button colour. */
  variant?: AlertDialogVariant;
  /** Called when the user confirms. */
  onNlConfirm?: () => void;
  /** Called when the user cancels. */
  onNlCancel?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'nl-alert-dialog': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          open?: boolean;
          heading?: string;
          description?: string;
          'confirm-label'?: string;
          'cancel-label'?: string;
          variant?: AlertDialogVariant;
        },
        HTMLElement
      >;
    }
  }
}

export const NlAlertDialog: React.FC<NlAlertDialogProps> = ({
  open = false,
  heading = '',
  description = '',
  confirmLabel = 'Bevestigen',
  cancelLabel = 'Annuleren',
  variant = 'default',
  onNlConfirm,
  onNlCancel,
  className,
  style,
}) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handleConfirm = () => onNlConfirm?.();
    const handleCancel  = () => onNlCancel?.();
    el.addEventListener('nlConfirm', handleConfirm);
    el.addEventListener('nlCancel',  handleCancel);
    return () => {
      el.removeEventListener('nlConfirm', handleConfirm);
      el.removeEventListener('nlCancel',  handleCancel);
    };
  }, [onNlConfirm, onNlCancel]);

  return (
    <nl-alert-dialog
      ref={ref}
      open={open}
      heading={heading}
      description={description}
      confirm-label={confirmLabel}
      cancel-label={cancelLabel}
      variant={variant}
      class={className}
      style={style}
    />
  );
};

NlAlertDialog.displayName = 'NlAlertDialog';
