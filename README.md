# Accessible UI patterns

Try the same four controls in Radix and BeeQ. Each example includes a keyboard flow, a WCAG 2.2 criterion, and a short note on what to check in your own page. The examples use fictional reading-room data. Input stays in the page.

## Run locally

Use Node.js 22.13 or newer.

```sh
npm ci
npm run dev
npm run build
npx playwright install chromium
npm test
```

Open the address printed by Vite. Choose a pattern at the top of the page, then try it in both columns with the keyboard.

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
