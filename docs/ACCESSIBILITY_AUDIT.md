# Accessibility audit

The local automated audit runs axe with WCAG 2.0, 2.1 and 2.2 A/AA rules on the homepage, Services, Industries and quote pages at desktop and mobile sizes. Browser checks cover the mobile drawer and Escape, language and theme preferences, search, keyboard access to a case study and project enquiry, reduced motion, and Academy accessibility. The screenshot strip also has a focused keyboard-navigation test with two synthetic captures. Synthetic records are restricted to test fixtures.

The eight sampled axe audits returned zero violations for both builds. The keyboard flow waits for the streamed page title before running axe, and it asserts the expected title at each step. This keeps document-title coverage in the test while waiting for the route to finish rendering.

Site headings, links and primary actions render before client motion starts. Decorative artwork uses empty alternative text, editorial photographs carry localized descriptions and credits, and published CMS images retain alternative text. Product captures can be opened without relying on scroll or touch, and the dialog includes labeled controls and a live caption. Reduced and minimal motion have a static reading experience. Motion, hover, and gallery state do not control access to information.

Automated tests cover detectable issues in the sampled interactions. Screen-reader testing with an authenticated media library and real approved imagery remains part of staging verification.
