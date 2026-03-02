# NL Design System - Claude Code Demo

## Project Goal
Demonstrate how Claude Code + Figma MCP can accelerate NL Design System component development — taking "Help Wanted" components to Community/Candidate status in minutes rather than weeks.

## Architecture

### Token Naming Convention
Three-tier system following `nl.{component}.{element}.{modifier}.{property}`:

| Tier | Layer | Example |
|------|-------|---------|
| 1 | Brand tokens | `nl.color.blue.500` |
| 2 | Common/Semantic tokens | `nl.feedback.error.color` |
| 3 | Component tokens | `nl.button.primary-action.background-color` |

- Tokens are stored as JSON in `tokens/`
- Compiled to CSS custom properties for runtime use
- CSS vars follow the same naming: `--nl-spinner-size`, `--nl-switch-track-color`

### Component Architecture
Each component has three layers:
1. **Token JSON** — `tokens/components/{name}.json`
2. **Web Component** — `components/{name}/{name}.tsx` (Stencil-style)
3. **React wrapper** — `components/{name}/{name}.react.tsx`

### Accessibility Requirements (WCAG 2.2 AA)
- All interactive components: keyboard navigable, focus-visible, 24x24px min touch target
- Spinner: `role="status"`, `aria-label`, `prefers-reduced-motion`
- Switch: `role="switch"`, `aria-checked`, Space/Enter to toggle
- Tabs: `role="tablist/tab/tabpanel"`, arrow key navigation, roving tabindex

### File Structure
```
designsystem/
├── CLAUDE.md
├── tokens/
│   ├── brand.json           # Tier 1: raw values
│   ├── common.json          # Tier 2: semantic aliases
│   └── components/
│       ├── spinner.json
│       ├── switch.json
│       └── tabs.json
├── components/
│   ├── spinner/
│   │   ├── spinner.tsx      # Stencil Web Component
│   │   ├── spinner.css
│   │   └── spinner.react.tsx
│   ├── switch/
│   │   ├── switch.tsx
│   │   ├── switch.css
│   │   └── switch.react.tsx
│   └── tabs/
│       ├── tabs.tsx
│       ├── tabs.css
│       └── tabs.react.tsx
└── demo/
    └── index.html           # Browser-runnable demo (no build required)
```

## Key Conventions
- CSS class names: `.nl-{component}`, `.nl-{component}__element`, `.nl-{component}--modifier`
- Component tag names: `nl-spinner`, `nl-switch`, `nl-tabs`
- Token prefix: `--nl-` for CSS custom properties
- React component names: PascalCase, e.g. `NlSpinner`, `NlSwitch`, `NlTabs`
- All components export a `@customElement('nl-{name}')` Stencil decorator
