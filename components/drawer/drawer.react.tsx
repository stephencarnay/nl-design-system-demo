/**
 * NL Design System — Drawer React wrapper
 *
 * Usage:
 *   import { NlDrawer } from '@nl-design-system/drawer-react';
 *
 *   <NlDrawer
 *     open={isOpen}
 *     heading="Instellingen"
 *     side="right"
 *     onNlClose={() => setOpen(false)}
 *   >
 *     <p>Drawer content</p>
 *     <div slot="footer">
 *       <button>Opslaan</button>
 *     </div>
 *   </NlDrawer>
 */

import React, { useEffect, useRef } from 'react';

export type DrawerSide = 'right' | 'left';

export interface NlDrawerProps {
  open?: boolean;
  heading?: string;
  side?: DrawerSide;
  onNlClose?: () => void;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'nl-drawer': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          open?: boolean;
          heading?: string;
          side?: DrawerSide;
        },
        HTMLElement
      >;
    }
  }
}

export const NlDrawer: React.FC<NlDrawerProps> = ({
  open = false,
  heading = '',
  side = 'right',
  onNlClose,
  children,
  className,
  style,
}) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handleClose = () => onNlClose?.();
    el.addEventListener('nlClose', handleClose);
    return () => el.removeEventListener('nlClose', handleClose);
  }, [onNlClose]);

  return (
    <nl-drawer
      ref={ref}
      open={open}
      heading={heading}
      side={side}
      class={className}
      style={style}
    >
      {children}
    </nl-drawer>
  );
};

NlDrawer.displayName = 'NlDrawer';
