/**
 * NL Design System — Tabs
 * Status: Community (Help Wanted → implemented by Claude Code demo)
 *
 * WCAG 2.2 AA compliance:
 * - SC 1.3.1: role="tablist", role="tab", role="tabpanel" structure
 * - SC 2.1.1: Full keyboard navigation (arrows, Home, End, Tab to panel)
 * - SC 2.4.3: Focus order follows reading order
 * - SC 4.1.2: aria-selected, aria-controls, aria-labelledby all exposed
 *
 * Keyboard contract (WAI-ARIA Authoring Practices 1.2 — Tabs pattern):
 * - ArrowLeft / ArrowRight: move focus between tabs (roving tabindex)
 * - Home: focus first tab
 * - End: focus last tab
 * - Tab: moves focus INTO the active panel (tabpanel)
 * - Enter / Space: (if panels don't auto-activate) activate focused tab
 */

import {
  Component,
  Host,
  Prop,
  State,
  Element,
  Listen,
  h,
} from '@stencil/core';

export interface TabItem {
  id: string;
  label: string;
  disabled?: boolean;
  panelContent?: string; /* simplified: use slot in real impl */
}

@Component({
  tag: 'nl-tabs',
  styleUrl: 'tabs.css',
  shadow: true,
})
export class NlTabs {
  @Element() el!: HTMLElement;

  /**
   * Array of tab definitions.
   * In a real implementation, tabs/panels would use named slots;
   * this version uses a `tabs` prop for demo simplicity.
   */
  @Prop() tabs: TabItem[] = [];

  /** Index of the initially selected tab. */
  @Prop() defaultSelectedIndex = 0;

  @State() selectedIndex: number = 0;
  @State() focusedIndex: number = 0;

  componentWillLoad() {
    this.selectedIndex = this.defaultSelectedIndex;
    this.focusedIndex  = this.defaultSelectedIndex;
  }

  /** Activate tab and update focus. Auto-activates on arrow key navigation. */
  private selectTab(index: number) {
    if (this.tabs[index]?.disabled) return;
    this.selectedIndex = index;
    this.focusedIndex  = index;
    // Move DOM focus to the button
    const buttons = this.el.shadowRoot?.querySelectorAll<HTMLButtonElement>('.nl-tabs__tab');
    buttons?.[index]?.focus();
  }

  @Listen('keydown')
  handleKeyDown(event: KeyboardEvent) {
    const enabledTabs = this.tabs
      .map((t, i) => ({ ...t, i }))
      .filter((t) => !t.disabled);

    const currentEnabledPos = enabledTabs.findIndex((t) => t.i === this.focusedIndex);

    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowUp': {
        event.preventDefault();
        const prev = enabledTabs[(currentEnabledPos - 1 + enabledTabs.length) % enabledTabs.length];
        this.selectTab(prev.i);
        break;
      }
      case 'ArrowRight':
      case 'ArrowDown': {
        event.preventDefault();
        const next = enabledTabs[(currentEnabledPos + 1) % enabledTabs.length];
        this.selectTab(next.i);
        break;
      }
      case 'Home': {
        event.preventDefault();
        this.selectTab(enabledTabs[0].i);
        break;
      }
      case 'End': {
        event.preventDefault();
        this.selectTab(enabledTabs[enabledTabs.length - 1].i);
        break;
      }
    }
  }

  render() {
    return (
      <Host>
        <div class="nl-tabs">
          {/* Tab list */}
          <div class="nl-tabs__list" role="tablist">
            {this.tabs.map((tab, index) => (
              <button
                key={tab.id}
                id={`nl-tab-${tab.id}`}
                class="nl-tabs__tab"
                role="tab"
                aria-selected={String(index === this.selectedIndex)}
                aria-controls={`nl-panel-${tab.id}`}
                aria-disabled={tab.disabled ? 'true' : undefined}
                tabindex={index === this.selectedIndex ? 0 : -1}
                onClick={() => this.selectTab(index)}
                onFocus={() => (this.focusedIndex = index)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab panels */}
          {this.tabs.map((tab, index) => (
            <div
              key={`panel-${tab.id}`}
              id={`nl-panel-${tab.id}`}
              class="nl-tabs__panel"
              role="tabpanel"
              aria-labelledby={`nl-tab-${tab.id}`}
              tabindex={0}
              hidden={index !== this.selectedIndex}
            >
              <slot name={tab.id}>{tab.panelContent}</slot>
            </div>
          ))}
        </div>
      </Host>
    );
  }
}
