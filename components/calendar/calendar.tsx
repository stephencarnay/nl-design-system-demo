/**
 * NL Design System — Calendar
 * Status: Help Wanted → implemented by Claude Code demo
 *
 * WCAG 2.2 AA compliance:
 * - SC 1.3.1: role="grid" with role="rowgroup", role="row", role="gridcell", role="columnheader"
 * - SC 2.1.1: Full keyboard navigation per ARIA APG Date Picker Dialog pattern:
 *     Arrow keys  — move day by day / week by week
 *     Page Up/Down — previous/next month
 *     Shift+Page Up/Down — previous/next year
 *     Home / End — first/last day of current week
 *     Enter / Space — select focused date
 * - SC 2.4.3: Roving tabindex — only focused day has tabindex="0"
 * - SC 2.4.7: Focus visible outline on focused cell
 * - SC 4.1.2: aria-selected on selected date; aria-label on each day button contains full date
 * - SC 1.3.3: Not solely relying on colour to indicate today/selected
 *
 * Dutch locale:
 * - Week starts on Monday (ISO 8601)
 * - Date format: d MMMM yyyy
 * - Dutch month and weekday names
 */

import {
  Component, Host, Prop, State, Event, EventEmitter,
  Method, Watch, h,
} from '@stencil/core';

const NL_MONTHS = [
  'januari','februari','maart','april','mei','juni',
  'juli','augustus','september','oktober','november','december',
];
const NL_WEEKDAYS_SHORT = ['Ma','Di','Wo','Do','Vr','Za','Zo'];
const NL_WEEKDAYS_LONG  = ['maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag','zondag'];

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfWeek(date: Date): Date {
  const d = startOfWeek(date);
  d.setDate(d.getDate() + 6);
  return d;
}

@Component({
  tag: 'nl-calendar',
  styleUrl: 'calendar.css',
  shadow: true,
})
export class NlCalendar {
  /** Currently selected date (ISO string YYYY-MM-DD). */
  @Prop({ mutable: true }) value?: string;

  /** Minimum selectable date (ISO string YYYY-MM-DD). */
  @Prop() min?: string;

  /** Maximum selectable date (ISO string YYYY-MM-DD). */
  @Prop() max?: string;

  /** Emitted when a date is selected. Detail is ISO date string. */
  @Event() nlChange!: EventEmitter<string>;

  @State() private viewYear!: number;
  @State() private viewMonth!: number;
  @State() private focusedDate!: Date;

  private gridId = `nl-cal-grid-${Math.random().toString(36).slice(2)}`;
  private today = new Date();

  connectedCallback() {
    const seed = this.value ? new Date(this.value) : new Date();
    this.viewYear   = seed.getFullYear();
    this.viewMonth  = seed.getMonth();
    this.focusedDate = seed;
  }

  @Watch('value')
  handleValueChange(v: string) {
    if (v) {
      const d = new Date(v);
      this.viewYear   = d.getFullYear();
      this.viewMonth  = d.getMonth();
      this.focusedDate = d;
    }
  }

  @Method()
  async focusDate(date: Date) {
    this.focusedDate = date;
    this.viewYear    = date.getFullYear();
    this.viewMonth   = date.getMonth();
    requestAnimationFrame(() => {
      const btn = this.el?.shadowRoot?.querySelector<HTMLElement>(`[data-date="${this.isoDate(date)}"]`);
      btn?.focus();
    });
  }

  private get minDate() { return this.min ? new Date(this.min) : null; }
  private get maxDate() { return this.max ? new Date(this.max) : null; }

  private isoDate(d: Date) {
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  private isDisabled(d: Date) {
    if (this.minDate && d < this.minDate) return true;
    if (this.maxDate && d > this.maxDate) return true;
    return false;
  }

  private navMonth(delta: number) {
    let m = this.viewMonth + delta;
    let y = this.viewYear;
    if (m > 11) { m -= 12; y++; }
    if (m < 0)  { m += 12; y--; }
    this.viewMonth = m;
    this.viewYear  = y;
    // Keep focus in view
    const fd = new Date(this.focusedDate);
    fd.setFullYear(y, m);
    const last = new Date(y, m + 1, 0).getDate();
    fd.setDate(Math.min(fd.getDate(), last));
    this.focusedDate = fd;
  }

  private navYear(delta: number) {
    this.viewYear += delta;
    const fd = new Date(this.focusedDate);
    fd.setFullYear(this.viewYear);
    this.focusedDate = fd;
  }

  private selectDate(d: Date) {
    if (this.isDisabled(d)) return;
    this.value = this.isoDate(d);
    this.nlChange.emit(this.value);
  }

  private handleKeydown(e: KeyboardEvent, d: Date) {
    let next = new Date(d);

    switch (e.key) {
      case 'ArrowRight': next.setDate(next.getDate() + 1); break;
      case 'ArrowLeft':  next.setDate(next.getDate() - 1); break;
      case 'ArrowDown':  next.setDate(next.getDate() + 7); break;
      case 'ArrowUp':    next.setDate(next.getDate() - 7); break;
      case 'PageDown':   e.shiftKey ? next.setFullYear(next.getFullYear()+1) : next.setMonth(next.getMonth()+1); break;
      case 'PageUp':     e.shiftKey ? next.setFullYear(next.getFullYear()-1) : next.setMonth(next.getMonth()-1); break;
      case 'Home':       next = startOfWeek(d); break;
      case 'End':        next = endOfWeek(d);   break;
      case 'Enter':
      case ' ':          e.preventDefault(); this.selectDate(d); return;
      default:           return;
    }

    e.preventDefault();
    this.focusedDate = next;
    this.viewYear    = next.getFullYear();
    this.viewMonth   = next.getMonth();

    requestAnimationFrame(() => {
      const btn = this.el?.shadowRoot?.querySelector<HTMLElement>(`[data-date="${this.isoDate(next)}"]`);
      btn?.focus();
    });
  }

  /** Build 6-week grid of dates starting from Monday of the first week in view month. */
  private buildGrid(): Date[][] {
    const first = new Date(this.viewYear, this.viewMonth, 1);
    const start = startOfWeek(first);
    const weeks: Date[][] = [];

    for (let w = 0; w < 6; w++) {
      const week: Date[] = [];
      for (let d = 0; d < 7; d++) {
        const cell = new Date(start);
        cell.setDate(start.getDate() + w * 7 + d);
        week.push(cell);
      }
      weeks.push(week);
    }
    return weeks;
  }

  // Needed to access shadow root in methods
  private el!: HTMLElement;

  render() {
    const grid = this.buildGrid();
    const selectedDate = this.value ? new Date(this.value) : null;
    const gridLabel = `${NL_MONTHS[this.viewMonth]} ${this.viewYear}`;

    return (
      <Host>
        <div class="nl-calendar">
          {/* Navigation */}
          <div class="nl-calendar__nav">
            <button
              type="button"
              class="nl-calendar__nav-btn"
              aria-label="Vorig jaar"
              onClick={() => this.navYear(-1)}
            >«</button>
            <button
              type="button"
              class="nl-calendar__nav-btn"
              aria-label="Vorige maand"
              onClick={() => this.navMonth(-1)}
            >‹</button>
            <span class="nl-calendar__nav-title" aria-live="polite" aria-atomic="true">
              {gridLabel}
            </span>
            <button
              type="button"
              class="nl-calendar__nav-btn"
              aria-label="Volgende maand"
              onClick={() => this.navMonth(1)}
            >›</button>
            <button
              type="button"
              class="nl-calendar__nav-btn"
              aria-label="Volgend jaar"
              onClick={() => this.navYear(1)}
            >»</button>
          </div>

          {/* Calendar grid */}
          <table
            class="nl-calendar__grid"
            role="grid"
            id={this.gridId}
            aria-label={gridLabel}
          >
            {/* Weekday headers */}
            <thead>
              <tr role="row">
                {NL_WEEKDAYS_SHORT.map((day, i) => (
                  <th
                    key={day}
                    role="columnheader"
                    class="nl-calendar__weekday"
                    scope="col"
                    abbr={NL_WEEKDAYS_LONG[i]}
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>

            {/* Date rows */}
            <tbody role="rowgroup">
              {grid.map((week, wi) => (
                <tr key={wi} role="row">
                  {week.map(d => {
                    const isOutside  = d.getMonth() !== this.viewMonth;
                    const isToday    = isSameDay(d, this.today);
                    const isSelected = selectedDate ? isSameDay(d, selectedDate) : false;
                    const isFocused  = isSameDay(d, this.focusedDate);
                    const disabled   = this.isDisabled(d);
                    const dateIso    = this.isoDate(d);

                    const ariaLabel = `${d.getDate()} ${NL_MONTHS[d.getMonth()]} ${d.getFullYear()}${
                      isToday    ? ', vandaag'     : ''
                    }${isSelected ? ', geselecteerd' : ''}`;

                    return (
                      <td key={dateIso} role="gridcell" class="nl-calendar__cell">
                        <button
                          type="button"
                          class={{
                            'nl-calendar__day': true,
                            'nl-calendar__day--today':   isToday,
                            'nl-calendar__day--outside': isOutside,
                          }}
                          tabindex={isFocused ? 0 : -1}
                          aria-label={ariaLabel}
                          aria-selected={isSelected ? 'true' : 'false'}
                          aria-disabled={disabled ? 'true' : undefined}
                          data-date={dateIso}
                          onClick={() => !disabled && this.selectDate(d)}
                          onKeyDown={e => !disabled && this.handleKeydown(e, d)}
                        >
                          {d.getDate()}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Host>
    );
  }
}
