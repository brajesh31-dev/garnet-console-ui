# Garnet Console UI

![Illustrated constellation reticle on a garnet lacquer finding plate](assets/sidereal-plate.svg)

**Three browser-native instruments for a fictional observing notebook.** Browse example coordinates, calculate the duration of an exposure series, and compare two angular readings. The original garnet lacquer, brass and etched reticle scenes are illustrative; all control state remains available independently of the art.

[![Live gallery](https://img.shields.io/badge/GitHub%20Pages-observing%20desk-723b4e)](https://brajesh31-dev.github.io/garnet-console-ui/) [![GitHub release](https://img.shields.io/github/v/release/brajesh31-dev/garnet-console-ui)](https://github.com/brajesh31-dev/garnet-console-ui/releases) [![MIT](https://img.shields.io/badge/license-MIT-b89762)](LICENSE)

[Live gallery](https://brajesh31-dev.github.io/garnet-console-ui/) · [Architecture](docs/ARCHITECTURE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Release guide](RELEASE.md)

## Contents

- [Try the gallery](#try-the-gallery)
- [🎛️ Instrument rack](#instrument-rack)
- [Integrate Target Reel](#integrate-target-reel)
- [Plan a capture series](#plan-a-capture-series)
- [Compare bearings](#compare-bearings)
- [Test locally](#test-locally)
- [Install from GitHub Packages](#install-from-github-packages)
- [Community and source](#community-and-source)

## Try the gallery

Run a static server at the repository root and visit the root or the [standalone Target Reel demo](./target-reel/).

```sh
python3 -m http.server 8000
```

The included targets are fictional examples, not an astronomical catalogue. The polar chart is an illustration and should not be used for pointing a telescope.

## Instrument rack

| Instrument | Task | Standalone |
| --- | --- | --- |
| Target Reel | Choose a fictional coordinate record while retaining full precision | [Open the reel](target-reel/index.html) |
| Exposure Ledger | Count actual frame integration plus gaps between frames | [Open the ledger](exposure-ledger/index.html) |
| Azimuth Offset | Compare relative angle direction across the circular zero | [Open the angle display](azimuth-offset/index.html) |

Take the [short walkthrough](QUICKSTART.md) or use the [interactive observing card](examples/observing-card/index.html). The card stores no values and receives only accepted catalogue selection and exposure events; a reticle draft isn't a committed selection.

## Integrate Target Reel

```html
<script type="module" src="./target-reel/target-reel.js"></script>
<garnet-target-reel precision="2"></garnet-target-reel>
<script type="module">
  const reel = document.querySelector("garnet-target-reel");
  reel.targets = [
    {id: "north", label: "North rehearsal", ra: 2.541, dec: 45.327, note: "Planning only"},
    {id: "east", label: "East rehearsal", ra: 6.45, dec: 7.33}
  ];
  reel.target = "east";
</script>
```

Each observation has a distinct `id`, a label, right ascension `ra` in [0,24) hours, declination `dec` in [−90,90] degrees, and an optional note. The component accepts up to 15 valid entries and returns copies from the `targets` and `selected` getters. Use `target` to choose an ID and `precision` to set 0–3 displayed decimals. Display precision never changes raw data. A rounded right ascension of 24 h wraps to 0 h.

The native target and precision selects, and Previous/Next buttons, work without chart gestures. Pointer or touch on the decorative chart previews the closest target; release selects it and cancellation restores the prior target. Bubbling, composed events are `garnet-preview`, `garnet-cancel`, and `garnet-target`, with the relevant original target record as their detail. Writing properties does not emit user events. Reduced motion suppresses reticle travel and the short commit ring.

## Plan a capture series

Import `./exposure-ledger/exposure-ledger.js` and use `<garnet-exposure-ledger></garnet-exposure-ledger>`. Set `plan` to `{frames,exposure,gap}` with seconds expressed to tenths. Frames are 1–999, exposure 0.1–900 s and gap 0–120 s. Read `result`: `{integration,overhead,total}`, in seconds. Integration is `frames × exposure`; overhead counts only the `frames − 1` gaps between frames. User changes emit `garnet-exposureplan` with `{plan,result}`, composed and bubbling. Programmatic updates are silent. [Standalone demo](./exposure-ledger/).

## Compare bearings

Import `./azimuth-offset/azimuth-offset.js` and use `<garnet-azimuth-offset></garnet-azimuth-offset>`. Assign `bearings = {from,to}` in degrees and read `offset`, the signed shortest turn through zero. Bearings normalize to [0,360) at a tenth of a degree. Positive is clockwise; a 180° tie is clockwise. The native inputs and Swap button emit the composed, bubbling `garnet-azimuthchange` event with `{bearings,offset}` for changes. Programmatic assignments do not emit it. This arithmetic helper has no device integration or magnetic adjustment. [Standalone demo](./azimuth-offset/).

## Test locally

```sh
npm test
npm run test:packages
CHROME_PATH=/path/to/chromium npm run test:browser
```

The package checks install local tarballs without network access. The existing [v1.0.0 release](https://github.com/brajesh31-dev/garnet-console-ui/releases/tag/v1.0.0) supplies four tarballs, a source ZIP, and checksums. The GitHub Packages and tag-backed delivery paths were verified separately by their original workflows. Pages is a moving deployment; public npm remains separate. See [Verification](docs/VERIFICATION.md).

[Architecture](./docs/ARCHITECTURE.md) · [Accessibility](./docs/ACCESSIBILITY.md) · [Artwork notice](./NOTICE.md) · [MIT license](./LICENSE)

## Install from GitHub Packages

Authenticate the `@brajesh31-dev` namespace for the GitHub registry; select a standalone module or the umbrella.

~~~sh
npm install @brajesh31-dev/garnet-console-ui-target-reel@1.0.0
npm install @brajesh31-dev/garnet-console-ui-exposure-ledger@1.0.0
npm install @brajesh31-dev/garnet-console-ui-azimuth-offset@1.0.0
~~~

The optional umbrella is `@brajesh31-dev/garnet-console-ui`. Register in the browser, not in a server-rendering process. GitHub Packages is separate from public npm.

## Community and source

Start at the [documentation index](docs/README.md). Read [Contributor guide](CONTRIBUTING.md), [Code of Conduct](CODE_OF_CONDUCT.md), [Support](SUPPORT.md), and [Security](SECURITY.md). The original artwork is by [Brajesh Kumar](AUTHORS.md) under [MIT](LICENSE); retain [Notice](NOTICE.md). This is a fictional planning UI, not wayfinding or telescope pointing. See [Privacy](PRIVACY.md) and [Limitations](DISCLAIMER.md).
