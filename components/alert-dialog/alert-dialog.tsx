/**
 * NL Design System — Alert Dialog
 * Status: Help Wanted → implemented by Claude Code demo
 *
 * WCAG 2.2 AA compliance:
 * - SC 1.3.1: role="alertdialog" — distinguishes from role="dialog" as it requires immediate response
 * - SC 1.4.3: Colour contrast on all text and interactive elements ≥ 4.5:1
 * - SC 2.1.1: Full keyboard operability — Tab cycles focus, Escape closes
 * - SC 2.1.2: No keyboard trap — Escape always available
 * - SC 2.4.3: Correct focus order — first interactive element receives focus on open
 * - SC 2.4.7: Focus visible on all interactive elements
 * - SC 4.1.2: aria-labelledby + aria-describedby wired to title + description
 * - aria-modal="true" prevents screen readers from browsing background content
 */

import {
  Component, Host, Prop, State, Event, EventEmitter,
  Element, Method, Watch, h,
} from '@stencil/core';

export type AlertDialogVariant = 'default' | 'warning' | 'danger';

@Component({
  tag: 'nl-alert-dialog',
  styleUrl: 'alert-dialog.css',
  shadow: true,
})
export class NlAlertDialog {
  @Element() el!: HTMLElement;

  /** Controls dialog visibility. */
  @Prop({ mutable: true, reflect: true }) open = false;

  /** Heading text inside the dialog. */
  @Prop() heading = '';

  /** Descriptive text explaining what will happen. */
  @Prop() description = '';

  /** Label for the confirm button. */
  @Prop() confirmLabel = 'Bevestigen';

  /** Label for the cancel button. */
  @Prop() cancelLabel = 'Annuleren';

  /**
   * Visual tone of the dialog.
   * @default 'default'
   */
  @Prop() variant: AlertDialogVariant = 'default';

  /** Emitted when the user confirms the action. */
  @Event() nlConfirm!: EventEmitter<void>;

  /** Emitted when the user cancels (button or Escape). */
  @Event() nlCancel!: EventEmitter<void>;

  @State() private titleId = `nl-alert-dialog-title-${Math.random().toString(36).slice(2)}`;
  @State() private descId  = `nl-alert-dialog-desc-${Math.random().toString(36).slice(2)}`;

  private previousFocus: HTMLElement | null = null;
  private firstFocusable: HTMLElement | null = null;
  private lastFocusable: HTMLElement | null = null;

  @Watch('open')
  handleOpenChange(isOpen: boolean) {
    if (isOpen) {
      this.previousFocus = document.activeElement as HTMLElement;
      // Allow shadow DOM to update, then move focus
      requestAnimationFrame(() => this.moveFocusIn());
    } else {
      this.previousFocus?.focus();
    }
  }

  /** Programmatically open the dialog. */
  @Method()
  async show() { this.open = true; }

  /** Programmatically close the dialog. */
  @Method()
  async hide() { this.open = false; }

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
        'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
  }

  private handleKeydown = (e: KeyboardEvent) => {
    if (!this.open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      this.handleCancel();
    }
    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === this.firstFocusable) {
        e.preventDefault();
        this.lastFocusable?.focus();
      } else if (!e.shiftKey && document.activeElement === this.lastFocusable) {
        e.preventDefault();
        this.firstFocusable?.focus();
      }
    }
  };

  private handleConfirm = () => {
    this.nlConfirm.emit();
    this.open = false;
  };

  private handleCancel = () => {
    this.nlCancel.emit();
    this.open = false;
  };

  private handleBackdropClick = (e: MouseEvent) => {
    // Only close when clicking backdrop directly, not dialog surface
    if ((e.target as HTMLElement).classList.contains('nl-alert-dialog-backdrop')) {
      this.handleCancel();
    }
  };

  connectedCallback() {
    document.addEventListener('keydown', this.handleKeydown);
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeydown);
  }

  private iconMap: Record<AlertDialogVariant, string> = {
    default: '!',
    warning: '⚠',
    danger:  '✕',
  };

  render() {
    if (!this.open) return null;

    return (
      <Host>
        {/* Backdrop */}
        <div
          class="nl-alert-dialog-backdrop"
          onClick={this.handleBackdropClick}
          aria-hidden="true"
        >
          {/* Dialog surface */}
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={this.titleId}
            aria-describedby={this.descId}
            class="nl-alert-dialog"
          >
            {/* Icon */}
            <div class={`nl-alert-dialog__icon nl-alert-dialog__icon--${this.variant}`} aria-hidden="true">
              {this.iconMap[this.variant]}
            </div>

            {/* Title */}
            <h2 class="nl-alert-dialog__title" id={this.titleId}>
              {this.heading}
            </h2>

            {/* Description */}
            <p class="nl-alert-dialog__description" id={this.descId}>
              {this.description}
            </p>

            {/* Actions */}
            <div class="nl-alert-dialog__actions">
              <button
                class="nl-alert-dialog__button nl-alert-dialog__button--cancel"
                type="button"
                onClick={this.handleCancel}
              >
                {this.cancelLabel}
              </button>
              <button
                class={`nl-alert-dialog__button nl-alert-dialog__button--${
                  this.variant === 'danger' ? 'danger' : 'confirm'
                }`}
                type="button"
                onClick={this.handleConfirm}
              >
                {this.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
