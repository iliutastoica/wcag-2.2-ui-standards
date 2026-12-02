# Accessibility evidence

This is a set of runnable component examples. Results apply to the tested page, state and browser. A library’s accessibility API and an automated audit are starting points for evaluating a complete page.

| Criteria | Evidence to collect |
| --- | --- |
| 1.3.1, 4.1.2 | Inspect names, roles, active tabs and switch state. Check BeeQ relationships across shadow roots with assistive technology. |
| 1.4.3, 1.4.11 | Measure text, focus indicators, input borders and selected states against their adjacent colors. Repeat in forced colors. |
| 1.4.4, 1.4.10 | Resize text to 200% and zoom to 400%. Check that labels, dialogs and actions remain available. |
| 2.1.1, 2.1.2, 2.4.3, 2.4.7 | Tab through each example. Exercise arrow keys, Space and Escape. Check visible focus and return focus. |
| 2.4.11, 2.5.8 | Check controls at narrow widths. Focus must remain visible and pointer targets must meet size or spacing requirements. |
| 3.3.1, 3.3.2, 4.1.3 | Submit an empty field. Verify the label, error, correction and announcement of the result. |

Run the automated suite against the built site. For a release, also exercise VoiceOver and Safari and NVDA and Firefox, touch input, forced colors and reduced motion. Record each result as pass, fail, pending or not applicable. Audio media, dragging and authentication are outside these examples. Use the [normative WCAG 2.2 standard](https://www.w3.org/TR/WCAG22/) for the full applicability review.

## Browser evidence

The component suite verifies modal focus cycling and Escape in both libraries, tab selection, switching a reminder on and off, and recovery from an empty display name. Axe scans cover modal and invalid-field states, plus the full page at 320px, 768px and 1440px in light and dark Chromium. A forced-colors test checks the first Tab stop, a visible focus outline, switch target size, reflow and local asset loading.

In this app, BeeQ reports the dialog’s initial closed state while its element hydrates. The wrapper only returns focus after a user-opened dialog closes, so loading the page leaves the skip link first in the tab order. The wrappers also connect the shadow input to its helper text and reflect panel references where the browser supports element-reference ARIA. Screen-reader checks remain necessary for those relationships. The [screenshots](docs/screenshots/) document visual states. Run `npm run capture:examples` after building to regenerate them.

## Manual status

The screen-reader/browser combinations and manual contrast checks remain pending until someone records the results. This repository makes no site-wide WCAG conformance claim.
