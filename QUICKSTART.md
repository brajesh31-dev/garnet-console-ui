# Quickstart: an illustrated observing notebook

Open the [gallery](https://brajesh31-dev.github.io/garnet-console-ui/) or serve the checkout with `python3 -m http.server 8000`. Fundamentals below use fictional records only.

1. **Target Reel:** use the named select and Previous/Next buttons to browse. Change displayed decimal precision and confirm the raw selected record doesn't change. Moving on the diagram previews a close item; releasing chooses it, while cancellation preserves the original selection.
2. **Exposure Ledger:** enter four frames, 12.5 seconds exposure and 1.5 seconds gap. Expected integration is 50.0 seconds, gap overhead 4.5 seconds, total 54.5 seconds. A single frame produces no between-frame overhead.
3. **Azimuth Offset:** compare two demonstration angles on either side of zero. The display shows a signed relative turn rather than a long path around the ring. Use the named inputs or Swap, not the decorative graphic.
4. **Observing card:** open the [working example](examples/observing-card/index.html) and select a fictional entry or edit the exposure count. Check the latest committed text; no external calendar, pointing or camera action happens.

See [Observing calculations](docs/OBSERVING-CALCULATIONS.md), [API](docs/API.md), and [Integration](docs/INTEGRATION.md).
