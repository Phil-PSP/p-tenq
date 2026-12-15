# Motion design system

The motion scale is 100, 150, 220, 350, 500 and 800 milliseconds from instant feedback through the slow entrance. Main easing is cubic Bézier (0.22, 1, 0.36, 1), entrance is (0.16, 1, 0.3, 1), and exit is (0.4, 0, 1, 1).

The Digital Core hero is a static optimized image with a CSS grid and gradient. Text and buttons are rendered immediately, along with one short, transform-only entrance for full-motion users. The active navigation marker animates only on entry. Interactive tiles use a restrained focus or hover scale. There is no continuous hero renderer or pointer tracking.

`MotionPreferenceProvider`, `MotionControl` and `MotionReveal` retain the existing preferences and lazy Motion import. Scroll reveals run once, preserve text visibility and stop if the user switches away from full motion. Reduced and minimal motion leave all content available. The engineering methodology uses native grouped disclosures and static connections. Galleries follow explicit buttons, keyboard arrows and touch gestures with no autoplay.

Use a CSS transition for micro-interactions, native disclosure for expandable content, and a single reveal for a section where it helps explain the reading order. For moving experimental Labs content, retain existing pause or visibility controls and verify the feature separately. Admin, portal and legal pages keep the simpler operational and reading layouts.
