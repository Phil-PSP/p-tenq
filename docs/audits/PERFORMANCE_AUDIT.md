# Recovery performance audit

The before and after layouts use the existing Next Image component and licensed web exports. The service grid now avoids fixed empty height. Local-only content is read on the server and stays outside deployment traces. Public site data continues to use the existing cache and revalidation paths.

Report local production measurements with the device configuration and server used in [test results](../testing/TEST_RESULTS.md). Lighthouse goals are 95 desktop and 90 mobile. Field INP and production backend latency require a release or an authorized staging deployment.
