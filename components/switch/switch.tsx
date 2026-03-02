/**
 * NL Design System — Switch (toggle)
 * Status: Community (Help Wanted → implemented by Claude Code demo)
 *
 * WCAG 2.2 AA compliance:
 * - SC 1.3.1: role="switch" + aria-checked conveys state to AT
 * - SC 2.1.1: Keyboard operable (Space and Enter toggle)
 * - SC 2.5.3: Visible label
 * - SC 2.5.8: 44x24px touch target (track is min 44px wide)
 * - SC 4.1.2: Name (aria-label/aria-labelledby), role, state all exposed
 */

import { Component, Host, Prop, State, Event, EventEmitter, h } from '@stencil/core';

@Component({
  tag: 'nl-switch',
  styleUrl: 'switch.css',
  shadow: true,
})
export class NlSwitch {
  /** Visible label text for the switch. */
  @Prop() label!: string;

  /** Controls whether the switch is on or off. */
  @Prop({ mutable: true, reflect: true }) checked = false;

  /** When true, the switch cannot be interacted with. */
  @Prop({ reflect: true }) disabled = false;

  /** ID of an external element that labels this switch (overrides `label` prop). */
  @Prop() labelledby?: string;

  /**
   * Fired when the switch state changes.
   * `detail` contains the new `checked` boolean value.
   */
  @Event() nlChange!: EventEmitter<boolean>;

  @State() private isFocused = false;

  private toggle() {
    if (this.disabled) return;
    this.checked = !this.checked;
    this.nlChange.emit(this.checked);
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.toggle();
    }
  }

  render() {
    return (
      <Host>
        <label class={{ 'nl-switch': true, 'nl-switch--disabled': this.disabled }}>
          <button
            class="nl-switch__button"
            role="switch"
            aria-checked={String(this.checked)}
            aria-label={this.labelledby ? undefined : this.label}
            aria-labelledby={this.labelledby}
            aria-disabled={this.disabled ? 'true' : undefined}
            disabled={this.disabled}
            onKeyDown={(e) => this.handleKeyDown(e)}
            onClick={() => this.toggle()}
            onFocus={() => (this.isFocused = true)}
            onBlur={() => (this.isFocused = false)}
          />
          <span class="nl-switch__label" aria-hidden="true">
            {this.label}
          </span>
        </label>
      </Host>
    );
  }
}
