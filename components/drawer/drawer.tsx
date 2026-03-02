/**
 * NL Design System — Drawer
 * Status: Help Wanted → implemented by Claude Code demo
 *
 * WCAG 2.2 AA compliance:
 * - SC 1.3.1: role="dialog" with aria-modal="true"
 * - SC 2.1.1: Full keyboard operability — Tab cycles focus within panel, Escape closes
 * - SC 2.1.2: No keyboard trap — Escape always releases focus
 * - SC 2.4.3: Focus order — close button receives focus on open
 * - SC 2.4.7: Focus visible on all interactive elements
 * - SC 4.1.2: aria-labelledby wired to drawer title
 * - Scroll locking on <body> when open
 */

import {
  Component, Host, Prop, State, Event, EventEmitter,
  Element, Method, Watch, h,
} from '@stencil/core';

export type DrawerSide = 'right' | 'left';

@Component({
  tag: 'nl-drawer',
  styleUrl: 'drawer.css',
  shadow: true,
})
export class NlDrawer {
  @Element() el!: HTMLElement;

  /** Controls drawer visibility. */
  @Prop({ mutable: true, reflect: true }) open = false;

  /** Heading shown in the drawer header. */
  @Prop() heading = '';

  /** Which edge the drawer slides in from. */
  @Prop() side: DrawerSide = 'right';

  /** Emitted when the drawer closes. */
  @Event() nlClose!: EventEmitter<void>;

  @State() private isClosing = false;

  private titleId = `nl-drawer-title-${Math.random().toString(36).slice(2)}`;
  private previousFocus: HTMLElement | null = null;
  private firstFocusable: HTMLElement | null = null;
  private lastFocusable: HTMLElement | null = null;

  @Watch('open')
  handleOpenChange(isOpen: boolean) {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      this.previousFocus = document.activeElement as HTMLElement;
      requestAnimationFrame(() => this.moveFocusIn());
    } else {
      document.body.style.overflow = '';
      this.previousFocus?.focus();
    }
  }

  @Method()
  async show() { this.open = true; }

  @Method()
  async hide() { this.close(); }

  private close() {
    this.isClosing = true;
    const duration = parseInt(
      getComputedStyle(this.el).getPropertyValue('--nl-drawer-duration') || '300',
      10
    );
    setTimeout(() => {
      this.isClosing = false;
      this.open = false;
      this.nlClose.emit();
    }, duration);
  }

  private moveFocusIn() {
    const root = this.el.shadowRoot;
    if (!root) return;
    const focusable = this.getFocusable(root);
    this.firstFocusable = focusable[0] || null;
    this.lastFocusable  = focusable[focusable.length - 1] || null;
    this.firstFocusable?.focus();
  }

  private getFocusable(root: ShadowRoot | HTMLElement): HTMLElement[] {
    return Array.from(
      root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
  }

  private handleKeydown = (e: KeyboardEvent) => {
    if (!this.open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
    }
    if (e.key === 'Tab') {
      const focusable = this.getFocusable(this.el.shadowRoot!);
      this.firstFocusable = focusable[0];
      this.lastFocusable  = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === this.firstFocusable) {
        e.preventDefault();
        this.lastFocusable?.focus();
      } else if (!e.shiftKey && document.activeElement === this.lastFocusable) {
        e.preventDefault();
        this.firstFocusable?.focus();
      }
    }
  };

  connectedCallback() { document.addEventListener('keydown', this.handleKeydown); }
  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeydown);
    document.body.style.overflow = '';
  }

  render() {
    if (!this.open && !this.isClosing) return null;

    return (
      <Host>
        {/* Backdrop */}
        <div
          class={{ 'nl-drawer-backdrop': true, 'nl-drawer-backdrop--closing': this.isClosing }}
          onClick={() => this.close()}
          aria-hidden="true"
        />

        {/* Panel */}
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={this.titleId}
          class={{
            'nl-drawer': true,
            [`nl-drawer--${this.side}`]: this.side !== 'right',
            'nl-drawer--closing': this.isClosing,
          }}
        >
          {/* Header */}
          <div class="nl-drawer__header">
            <h2 class="nl-drawer__title" id={this.titleId}>{this.heading}</h2>
            <button
              class="nl-drawer__close"
              type="button"
              aria-label="Sluiten"
              onClick={() => this.close()}
            >
              ✕
            </button>
          </div>

          {/* Body slot */}
          <div class="nl-drawer__body">
            <slot />
          </div>

          {/* Footer slot */}
          <div class="nl-drawer__footer">
            <slot name="footer" />
          </div>
        </div>
      </Host>
    );
  }
}
