# Azimuth Offset

Read a local relative angle for two fictional readings.

## Try it

[Open the standalone demo](https://brajesh31-dev.github.io/garnet-console-ui/azimuth-offset/). Edit the two named values, then Swap. The signed display represents the shortest bounded rotation; read it from text instead of watching the needle.

## Embed it

~~~html
<script type="module" src="./azimuth-offset.js"></script>
<garnet-azimuth-offset></garnet-azimuth-offset>
~~~

Use an HTTP module URL or the scoped `@brajesh31-dev/garnet-console-ui-azimuth-offset@1.0.0` with authorized GitHub Packages credentials. The umbrella also exposes a `/azimuth-offset` subpath. Read the [integration guide](https://github.com/brajesh31-dev/garnet-console-ui/blob/main/docs/INTEGRATION.md) for an offline archive option.

Use bearings and offset; ordinary user changes emit garnet-azimuthchange. No real navigation, magnetic adjustment or mounted equipment control. The [API](https://github.com/brajesh31-dev/garnet-console-ui/blob/main/docs/API.md) documents state and events. Original art and code by Brajesh Kumar; retain the [MIT license](LICENSE).
