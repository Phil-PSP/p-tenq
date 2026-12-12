# Accessibility

The project targets WCAG 2.2 AA. The visible content works without motion. Visitors can choose a motion setting, and the system preference still constrains immersive movement. Standard scrolling and keyboard shortcuts retain their usual behavior. The command palette, image viewer and assistant use native dialogs. The universe works as a list, architecture nodes work by keyboard, and visual connections also have a text description. Presentation controls support buttons, arrow keys, touch gestures and exit controls.

Mobile windows use a single active application panel. Desktop windows support keyboard moves and resizing. The terminal has a labelled input and a live log. Every algorithm presents its result in text or native control state. Reading mode has an explicit exit, adjustable font size, and a table of contents when sufficient headings are present.

Verify the requested six viewport sizes, focus visibility, typing and keyboard navigation, and reduced motion. [Progress and measured results](PROGRESS.md) records the automated audit and browser runs. Complete a manual assistive-technology pass in the intended deployment environment.

To extend the default desktop and mobile Chromium projects, install Playwright Firefox and WebKit, set `P_TENQ_CROSS_BROWSER=1`, then run `npm run test:e2e`. On Windows, `P_TENQ_BROWSER_PATH` can select a locally installed Chrome or Edge executable for the Chromium projects.
