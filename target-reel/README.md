# Target Reel

Select a fictional observing entry without modifying its recorded coordinates.

## Try it

[Open the standalone demo](https://brajesh31-dev.github.io/garnet-console-ui/target-reel/). Try Previous and Next or the native catalogue select. Test precision independently. A pointer preview isn't an accepted record; release selects and cancel restores.

## Embed it

~~~html
<script type="module" src="./target-reel.js"></script>
<garnet-target-reel></garnet-target-reel>
~~~

Use an HTTP module URL or the scoped `@brajesh31-dev/garnet-console-ui-target-reel@1.0.0` with authorized GitHub Packages credentials. The umbrella also exposes a `/target-reel` subpath. Read the [integration guide](https://github.com/brajesh31-dev/garnet-console-ui/blob/main/docs/INTEGRATION.md) for an offline archive option.

The value of a committed target is available through the selected snapshot and garnet-target; use raw source values, not the reticle geometry. The [API](https://github.com/brajesh31-dev/garnet-console-ui/blob/main/docs/API.md) documents state and events. Original art and code by Brajesh Kumar; retain the [MIT license](LICENSE).
