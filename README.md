# Garnet Console UI

A browser-native astronomy workstation with original lacquer, brass, and etched reticle art. **Target Reel is implemented.** The gallery marks other instrument concepts as not shipped.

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

## Test locally

```sh
npm test
npm run test:packages
CHROME_PATH=/path/to/chromium npm run test:browser
```

The package checks install local tarballs without network access. No package registry, hosted site, or release is currently available.

[Architecture](./docs/ARCHITECTURE.md) · [Artwork notice](./NOTICE.md) · [MIT license](./LICENSE)
