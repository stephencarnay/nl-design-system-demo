/**
 * NL Design System — Spinner / Loading indicator
 * Status: Community (Help Wanted → implemented by Claude Code demo)
 *
 * WCAG 2.2 AA compliance:
 * - SC 1.3.1: role="status" communicates loading state to assistive technology
 * - SC 2.5.8: Not interactive, no touch target requirement
 * - Respects prefers-reduced-motion via CSS
 */

import { Component, Host, Prop, h } from '@stencil/core';

export type SpinnerSize = 'sm' | 'md' | 'lg';

@Component({
  tag: 'nl-spinner',
  styleUrl: 'spinner.css',
  shadow: true,
})
export class NlSpinner {
  /**
   * Visual size of the spinner.
   * @default 'md'
   */
  @Prop() size: SpinnerSize = 'md';

  /**
   * Accessible label announced to screen readers.
   * Override when a more specific message is appropriate,
   * e.g. "Saving changes…" instead of the default "Loading".
   * @default 'Loading'
   */
  @Prop() label = 'Loading';

  render() {
    return (
      <Host>
        <span
          class={{
            'nl-spinner': true,
            [`nl-spinner--${this.size}`]: this.size !== 'md',
          }}
          role="status"
          aria-label={this.label}
        >
          <span class="nl-spinner__ring" aria-hidden="true" />
          {/* Visually hidden text for screen readers that don't announce aria-label on role=status */}
          <span class="nl-visually-hidden">{this.label}</span>
        </span>
      </Host>
    );
  }
}
