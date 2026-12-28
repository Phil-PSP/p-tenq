# P-TENQ — adaptive presentation with shared navigation

The five automatically selected platform profiles change visual composition, while all visitors use the same top header, desktop menu and top-right mobile menu. The theme menu contains theme and motion preferences only; the interface selector (including the Appearance submenu), fixed Windows navigation rail, mobile bottom dock and duplicate homepage launch shortcuts were removed.

- Structured (Windows): split workspace feature and compact square-cornered surfaces.
- Editorial (macOS): floating top header, cinematic photographic cover, layered text and controls, magazine service grid.
- Fluid (iOS/iPadOS): image-first gallery with touch swipes and centered content.
- Expressive (Android): separate green-neutral editorial surfaces and rounded modules.
- Engineering (Linux): technical typography and structured feature layout; public destinations remain available via the header and search.

The cinematic hero's content row grows with long headlines rather than clipping the call to action or overlapping the carousel controls. Existing carousel controls, business CTAs, contact, search, language selection and approved public routes remain available. No changes to database, credentials, provider settings, private content or paid resources. Platform hints are best-effort; the existing local preference format remains compatible with previously saved preferences. No fingerprinting or transmission of platform data.

Release gate: lint, types, unit/integration, production and draft-preview browser suites, audit, credential scan and Netlify preview. Browser tests assert shared top navigation and the absence of duplicate controls across profiles, all four cinematic slides, route persistence, readable Solutions dropdowns and mobile accessibility. Production release requires explicit owner approval after verification.
