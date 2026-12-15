# Image and homepage performance audit

The comparison uses optimized local builds, with integrations held in their setup states. The browser sample records median values from three fresh Edge contexts in each form factor. The Lighthouse lab runs use Lighthouse 13.8 and Chromium 160 with desktop and mobile presets. Reports and traces are stored under `.tooling/visual-audit` outside Git.

## Local browser measurements

| Homepage metric | Desktop before | Desktop after | Mobile before | Mobile after |
| --- | ---: | ---: | ---: | ---: |
| Largest contentful paint | 156 ms | 344 ms | 172 ms | 300 ms |
| Time to first byte | 8 ms | 18 ms | 8 ms | 18 ms |
| Cumulative layout shift | 0.0416 | 0.0024 | 0 | 0 |
| Encoded hero image | 15,035 B | 28,655 B | 32,742 B | 46,226 B |
| Encoded JavaScript | 169,651 B | 169,760 B | 169,651 B | 169,760 B |
| Resource transfer | 682,618 B | 740,192 B | 700,325 B | 773,960 B |

The updated frame reduces desktop layout shift. The richer image treatment adds transfer and increases unthrottled local LCP in these samples. The reported local LCP and CLS remain below 2.5 s and 0.1. These numbers are lab measurements on the same workstation and include variation from local browser and server activity.

Next Image matches image selection to the rendered column and optimizes the selected response. The homepage preloads one hero. Content images outside the lead compositions load lazily. Device screenshot frames use a static aspect ratio and contain the entire screen. The nine selected owner images use 1280 × 720 WebP exports of about 62–107 KB each. Source PNGs are retained separately and are outside the rendered image paths.

## Lighthouse lab comparison

| Metric | Desktop before | Desktop after | Mobile before | Mobile after |
| --- | ---: | ---: | ---: | ---: |
| Performance score | 99 | 81 | 82 | 74 |
| Accessibility score | 100 | 100 | 100 | 100 |
| SEO score for local drafts | 58 | 61 | 58 | 61 |
| Largest contentful paint | 806 ms | 916 ms | 3270 ms | 1765 ms |
| Cumulative layout shift, rounded | 0.04 | 0.01 | 0 | 0.04 |
| Total blocking time | 5 ms | 394 ms | 434 ms | 1510 ms |

The updated builds meet the 2.5 s LCP and 0.1 CLS targets in this Lighthouse run, while performance scores and total blocking time fall short of the desktop 95, mobile 90 and 200 ms targets. Mobile LCP improves as long tasks increase. The mobile trace shows more style and layout work and more script execution time, including work attributed to framework chunks and unattributed browser activity. Both builds also have a roughly 383 KB draft-logo image delivery opportunity. The optimized bytes and browser samples above distinguish the image payload change from the broader Lighthouse CPU result.

## Scope of release measurements

The draft baseline and review builds instruct crawlers to stay out. Their SEO scores are diagnostic only. Field LCP and INP, production SEO, client connectivity, and authenticated Supabase Storage performance require the owner-approved staging or release environment. The automated checks have no production traffic sample.
