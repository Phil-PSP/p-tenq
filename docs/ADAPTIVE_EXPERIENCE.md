# P-TENQ — adaptive presentation with shared navigation

The five automatically selected platform profiles change visual composition, while all visitors use the same top header, desktop menu and top-right mobile menu. Appearance preferences remain available under the theme menu; the extra homepage interface selector, fixed Windows navigation rail, mobile bottom dock and duplicate homepage launch shortcuts were removed.

- Structured (Windows): split workspace feature and compact square-cornered surfaces.
- Editorial (macOS): floating top header, cinematic photographic cover, layered text and controls, magazine service grid.
- Fluid (iOS/iPadOS): image-first gallery with touch swipes and centered content.
- Expressive (Android): separate green-neutral editorial surfaces and rounded modules.
- Engineering (Linux): technical typography and structured feature layout; public destinations remain available via the header and search.

The cinematic hero's content row grows with long headlines rather than clipping the call to action or overlapping the carousel controls. Existing carousel controls, business CTAs, contact, search, language selection and approved public routes remain available. No changes to database, credentials, provider settings, private content or paid resources. Settings persist locally; hints are best-effort and visitors can override them in Appearance. No fingerprinting or transmission of platform data.

Release gate: lint, types, unit/integration, production and draft-preview browser suites, audit, credential scan and Netlify preview. Browser tests assert shared top navigation and the absence of duplicate controls across profiles, all four cinematic slides, route persistence and mobile accessibility. Production release requires explicit owner approval after verification.
