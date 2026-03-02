/**
 * NL Design System — Date Picker
 * Status: Help Wanted → implemented by Claude Code demo
 *
 * Composes nl-calendar inside a popup dialog on a text input.
 *
 * WCAG 2.2 AA compliance:
 * - SC 1.3.1: role="combobox" on input with aria-haspopup="dialog" and aria-expanded
 * - SC 2.1.1: Full keyboard operability — all calendar keys, plus Escape to close
 * - SC 2.4.3: Focus management — focus enters calendar on open, returns to input on close/select
 * - SC 2.4.7: Focus visible on input and all calendar elements
 * - SC 4.1.2: aria-label on toggle button; aria-controls links input to popup
 *
 * Dutch locale:
 * - Placeholder and display format: dd-mm-jjjj
 * - Error messages in Dutch
 */

import {
  Component, Host, Prop, State, Event, EventEmitter,
  Element, Method, Listen, h,
} from '@stencil/core';

const NL_MONTHS = [
  'januari','februari','maart','april','mei','juni',
  'juli','augustus','september','oktober','november','december',
];

function parseNlDate(s: string): Date | null {
  // Accepts dd-mm-jjjj or dd/mm/jjjj or dd.mm.jjjj
  const m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/);
  if (!m) return null;
  const d = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10) - 1;
  const y  = parseInt(m[3], 10);
  const dt = new Date(y, mo, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== d) return null;
  return dt;
}

function formatNlDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}-${m}-${y}`;
}

function formatAriaDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${parseInt(d)} ${NL_MONTHS[parseInt(m)-1]} ${y}`;
}

@Component({
  tag: 'nl-date-picker',
  styleUrl: 'date-picker.css',
  shadow: true,
})
export class NlDatePicker {
  @Element() el!: HTMLElement;

  /** Field label (rendered outside this component by Form Field). */
  @Prop() label = '';

  /** Currently selected date as ISO string (YYYY-MM-DD). */
  @Prop({ mutable: true }) value?: string;

  /** Minimum selectable date (ISO YYYY-MM-DD). */
  @Prop() min?: string;

  /** Maximum selectable date (ISO YYYY-MM-DD). */
  @Prop() max?: string;

  /** Emitted when the date value changes. Detail is ISO string or null. */
  @Event() nlChange!: EventEmitter<string | null>;

  @State() private isOpen    = false;
  @State() private inputText = '';
  @State() private hasError  = false;
  @State() private errorMsg  = '';

  private popupId   = `nl-dp-popup-${Math.random().toString(36).slice(2)}`;
  private inputRef!: HTMLInputElement;

  connectedCallback() {
    if (this.value) this.inputText = formatNlDate(this.value);
  }

  @Method()
  async open()  { this.isOpen = true;  }

  @Method()
  async close() { this.isOpen = false; this.inputRef?.focus(); }

  private openPopup() {
    this.isOpen = true;
    requestAnimationFrame(() => {
      const cal = this.el.shadowRoot?.querySelector<any>('nl-calendar');
      cal?.focusDate(this.value ? new Date(this.value) : new Date());
    });
  }

  private closePopup() {
    this.isOpen = false;
    this.inputRef?.focus();
  }

  private handleInputChange(e: InputEvent) {
    this.inputText = (e.target as HTMLInputElement).value;
    this.hasError  = false;
  }

  private handleInputBlur() {
    if (!this.inputText.trim()) {
      this.value   = undefined;
      this.hasError = false;
      this.nlChange.emit(null);
      return;
    }
    const parsed = parseNlDate(this.inputText);
    if (parsed) {
      const iso = `${parsed.getFullYear()}-${String(parsed.getMonth()+1).padStart(2,'0')}-${String(parsed.getDate()).padStart(2,'0')}`;
      this.value     = iso;
      this.inputText = formatNlDate(iso);
      this.hasError  = false;
      this.nlChange.emit(iso);
    } else {
      this.hasError = true;
      this.errorMsg = 'Voer een geldige datum in (dd-mm-jjjj).';
    }
  }

  private handleInputKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') { this.handleInputBlur(); return; }
    if (e.key === 'ArrowDown' || e.key === 'F4') { e.preventDefault(); this.openPopup(); }
    if (e.key === 'Escape' && this.isOpen) { e.preventDefault(); this.closePopup(); }
  }

  private handleCalendarChange(e: CustomEvent<string>) {
    const iso = e.detail;
    this.value     = iso;
    this.inputText = formatNlDate(iso);
    this.hasError  = false;
    this.nlChange.emit(iso);
    this.closePopup();
  }

  @Listen('keydown', { target: 'window' })
  handleWindowKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && this.isOpen) this.closePopup();
  }

  render() {
    const popupLabel = this.value ? `Geselecteerde datum: ${formatAriaDate(this.value)}. Kies een andere datum.` : 'Kies een datum';
    return (
      <Host>
        <div class={{ 'nl-date-picker': true, 'nl-date-picker--error': this.hasError }}>

          {/* Input + toggle */}
          <div class="nl-date-picker__field">
            <input
              ref={el => { if (el) this.inputRef = el; }}
              class="nl-date-picker__input"
              type="text"
              inputmode="numeric"
              role="combobox"
              aria-expanded={this.isOpen ? 'true' : 'false'}
              aria-haspopup="dialog"
              aria-controls={this.popupId}
              aria-autocomplete="none"
              placeholder="dd-mm-jjjj"
              value={this.inputText}
              onInput={e => this.handleInputChange(e as InputEvent)}
              onBlur={() => this.handleInputBlur()}
              onKeyDown={e => this.handleInputKeydown(e)}
            />
            <button
              type="button"
              class="nl-date-picker__toggle"
              aria-label={popupLabel}
              aria-expanded={this.isOpen ? 'true' : 'false'}
              aria-haspopup="dialog"
              onClick={() => this.isOpen ? this.closePopup() : this.openPopup()}
            >
              &#128197;
            </button>
          </div>

          {/* Error message */}
          {this.hasError && (
            <p role="alert" style={{ fontSize: '0.875rem', color: '#dc2626', marginTop: '0.25rem' }}>
              {this.errorMsg}
            </p>
          )}

          {/* Calendar popup */}
          <div
            id={this.popupId}
            class="nl-date-picker__popup"
            role="dialog"
            aria-modal="true"
            aria-label="Datum kiezen"
            hidden={!this.isOpen}
          >
            <nl-calendar
              value={this.value}
              min={this.min}
              max={this.max}
              onNlChange={e => this.handleCalendarChange(e as CustomEvent<string>)}
            />
            <p class="nl-date-picker__hint">
              Pijltoetsen: dag · Pg Up/Dn: maand · Shift+Pg: jaar · Home/End: week · Enter: selecteer · Esc: sluiten
            </p>
          </div>
        </div>
      </Host>
    );
  }
}
