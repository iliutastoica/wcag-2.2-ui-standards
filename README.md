# Accessible UI patterns

Try the same four controls in Radix and BeeQ in a fictional reading room. Each example has a keyboard walkthrough, a related WCAG 2.2 criterion, and a short note on what to check in your own page. Input stays in the page.

[Open the live examples](https://iliutastoica.github.io/wcag-2.2-ui-standards/)

## Run locally

Use Node.js 22.13 or newer.

```sh
npm ci
npm run dev
npm run build
npx playwright install chromium
npm test
npm run capture:examples
```

Open the address printed by Vite. Choose a pattern at the top of the page, then try it in both columns with the keyboard.

## What the examples show

These are screenshots of the local production build in Chromium. The examples above are interactive.

### Modal dialog

Open the shortcut guide in either library to check that focus enters the dialog, stays inside while it is open, and returns to the opener on Escape.

![Radix keyboard shortcut dialog with Tab, Shift+Tab and Esc rows](docs/screenshots/dialog-radix.png)

[BeeQ open dialog](docs/screenshots/dialog-beeq.png) · [Both dialog openers and keyboard walkthrough](docs/screenshots/dialog-triggers.png)

### Tabs

Switch between visiting hours and entrance information. The screenshot shows Radix on Overview and BeeQ on Access.

![Radix displays visiting hours while BeeQ displays step-free entrance information](docs/screenshots/tabs.png)

### Switch

Turn on reminders to reveal sample closing-time instructions. The status text shows whether reminders are on or off.

![Radix shows the closing-time reminder and BeeQ shows reminders off](docs/screenshots/switch.png)

[Stacked switch examples at 390px in dark mode](docs/screenshots/switch-mobile-dark.png)

### Form field

Submit an empty name to trigger a text error. Enter a valid name to update the visible reader card. The screenshot shows both outcomes.

![Radix shows the empty-name error and BeeQ shows a saved reader card](docs/screenshots/form-field.png)

## Keyboard flows

| Pattern | Try it | What to verify |
| --- | --- | --- |
| [Dialog](https://www.w3.org/TR/WCAG22/#no-keyboard-trap) | Open shortcuts, press Tab and Escape | Accessible name, initial focus, focus containment and return focus |
| [Tabs](https://www.w3.org/TR/WCAG22/#name-role-value) | Focus a tab, press an arrow, then Enter | Focus and selected state, visible content and the tab-to-panel relationship |
| [Switch](https://www.w3.org/TR/WCAG22/#keyboard) | Toggle reading reminders with Space | Stable label, announced state and a visible focus indicator |
| [Form field](https://www.w3.org/TR/WCAG22/#error-identification) | Save an empty name, then correct it | Associated label, readable error, status announcement and recovery |

```mermaid
flowchart LR
    A["Open shortcuts"] --> B["Focus enters dialog"]
    B --> C["Tab stays inside"]
    C --> D["Escape closes dialog"]
    D --> E["Focus returns to the opener"]
```

```mermaid
flowchart LR
    A["Submit empty name"] --> B["Read the field error"]
    B --> C["Enter a display name"]
    C --> D["Save and hear the status"]
```

```mermaid
flowchart LR
    A["Focus active tab"] --> B["Move with an arrow key"]
    B --> C["Activate a tab if needed"]
    C --> D["Read its selected panel"]
```

```mermaid
flowchart LR
    A["Focus reading reminders"] --> B["Press Space"]
    B --> C["Read the new state"]
```

Radix provides the dialog, tabs, switch and label primitives. BeeQ provides its public web components for the same examples. The page supplies the wording, layout, state and form validation. Those choices still need testing in context.

[Review the accessibility evidence](ACCESSIBILITY.md) · [Radix accessibility docs](https://www.radix-ui.com/primitives/docs/overview/accessibility) · [BeeQ project](https://github.com/Endava/BEEQ)

The Radix packages are MIT licensed and BeeQ is Apache-2.0 licensed. See [Third-party notices](THIRD_PARTY_NOTICES.md) and the license files distributed with the dependencies.

## Design system

The examples use a shared CSS token file in `src/tokens.css`. Palette values, type, spacing, and sizes form the foundations. Semantic roles describe surfaces, text, borders, and focus. Component tokens reference those roles for panels, buttons, and fields.

The live **Design tokens** section shows the colors in the active system theme, the two type sizes, all five spacing steps, and the 2.75rem minimum control height. Radix examples consume the shared CSS directly. BeeQ keeps its own component tokens and theme behavior, uses the shared font, and gets the same minimum target height through its exported parts. The sample forms pair visual error styling with an error message. The accent is decorative.

Use the token file when extending a demo. Check the result in both themes and in forced colors, including focus and invalid states.
