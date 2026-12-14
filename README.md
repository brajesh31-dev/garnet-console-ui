# Garnet Console UI

![Illustrated constellation reticle on a garnet lacquer finding plate](assets/sidereal-plate.svg)

A browser-native astronomy workstation with original lacquer, brass, and etched reticle art. Three standalone instruments: Target Reel for coordinate lookup, Exposure Ledger for planning capture time, and Azimuth Offset for computing the shortest relative turn.

[Live gallery](https://brajesh31-dev.github.io/garnet-console-ui/) · [Architecture](docs/ARCHITECTURE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Release guide](RELEASE.md)

## Contents

- [Try the gallery](#try-the-gallery)
- [Integrate Target Reel](#integrate-target-reel)
- [Install from GitHub Packages](#install-from-github-packages)
- [Artwork notice](NOTICE.md)

## Try the gallery

Run a static server at the repository root and visit the root or the [standalone Target Reel demo](./target-reel/).

```sh
python3 -m http.server 8000
```

The included targets are fictional examples, not an astronomical catalogue. The polar chart is an illustration and should not be used for pointing a telescope.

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

The package checks install local tarballs without network access. No package registry, hosted site, or release is currently available.

[Architecture](./docs/ARCHITECTURE.md) · [Accessibility](./docs/ACCESSIBILITY.md) · [Artwork notice](./NOTICE.md) · [MIT license](./LICENSE)

## Install from GitHub Packages

Authenticate the `@brajesh31-dev` namespace for the GitHub registry; select a standalone module or the umbrella.

~~~sh
npm install @brajesh31-dev/garnet-console-ui-target-reel
npm install @brajesh31-dev/garnet-console-ui-exposure-ledger
npm install @brajesh31-dev/garnet-console-ui-azimuth-offset
~~~

The optional umbrella is `@brajesh31-dev/garnet-console-ui`. Register in the browser, not in a server-rendering process. GitHub Packages is separate from public npm.
