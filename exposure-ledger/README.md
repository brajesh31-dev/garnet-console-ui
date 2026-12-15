# Exposure Ledger

Add integration time and gaps for a fictional sequence.

## Try it

[Open the standalone demo](https://brajesh31-dev.github.io/garnet-console-ui/exposure-ledger/). Use four frames at 12.5 seconds with 1.5 seconds gap. The total is 54.5 seconds, including 4.5 seconds between frames. One frame has zero gap overhead.

## Embed it

~~~html
<script type="module" src="./exposure-ledger.js"></script>
<garnet-exposure-ledger></garnet-exposure-ledger>
~~~

Use an HTTP module URL or the scoped `@brajesh31-dev/garnet-console-ui-exposure-ledger@1.0.0` with authorized GitHub Packages credentials. The umbrella also exposes a `/exposure-ledger` subpath. Read the [integration guide](https://github.com/brajesh31-dev/garnet-console-ui/blob/main/docs/INTEGRATION.md) for an offline archive option.

Read plan and result. Native edits emit garnet-exposureplan; assigning plan hydrates silently. No device action occurs. The [API](https://github.com/brajesh31-dev/garnet-console-ui/blob/main/docs/API.md) documents state and events. Original art and code by Brajesh Kumar; retain the [MIT license](LICENSE).
