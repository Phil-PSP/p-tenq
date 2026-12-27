# P-TENQ 5.0 — distinct public interface compositions

The five automatically selected platform profiles now change layout and navigation, not merely colours and radii. The homepage offers an immediate, localized interface selector including the classic fallback.

- Structured (Windows): fixed workspace navigation rail on wide screens, split workspace feature and a compact launch area.
- Editorial (macOS): floating header, cinematic photographic cover, layered text and controls, magazine service grid.
- Fluid (iOS/iPadOS): image-first gallery with touch swipes, centered content, viewport-bottom navigation.
- Expressive (Android): separate green-neutral editorial surfaces, rounded modules and an edge-to-edge mobile navigation rail.
- Engineering (Linux): wide technical layout, quick navigation links and a local allowlisted command input. Commands only navigate to actual public routes; no shell, remote execution or fabricated platform metrics.

All profiles reuse the existing carousel, copy, brand, content eligibility, localized routes and enquiry flows. No database, credentials, provider settings, private content or paid resources are changed. Dark surfaces remain graphite except intentional meaningful photo and data colours. Settings persist locally; hints are best-effort and visitors can override them. No fingerprinting or transmission of platform data.

The bottom navigation is rendered as a sibling of the sticky header, correcting the backdrop-filter containing-block regression that intercepted Search and Menu taps in the earlier preview. Existing jump links remain accessible. Reduced-motion preferences are respected. Profile layouts adapt to viewport size even when a visitor manually selects a profile intended for a different device.

Release gate: lint, types, unit and integration, production and draft-preview browser suites, audit, credential scan and Netlify preview. The updated browser tests assert real geometry, keyboard/mobile controls, route persistence, command allowlisting, and accessible light-mode mobile navigation. Production release still requires explicit owner approval after verification.
