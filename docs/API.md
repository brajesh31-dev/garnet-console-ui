# Component API

Load only the leaf you want, or the umbrella for three registration paths. In server-rendered applications import on the browser side and wait for definition before assigning public properties.

| Tag | Public state | Effective user events |
| --- | --- | --- |
| `garnet-target-reel` | `targets`, selected ID via `target`, selected snapshot, `precision` from 0 to 3 | `garnet-preview`, `garnet-cancel`, and committed `garnet-target` with an original record |
| `garnet-exposure-ledger` | `plan={frames,exposure,gap}`, `result={integration,overhead,total}` in seconds | `garnet-exposureplan` with `{plan,result}` |
| `garnet-azimuth-offset` | `bearings={from,to}` and read-only signed `offset` | `garnet-azimuthchange` with `{bearings,offset}` |

Events are bubbling and composed. For a host, distinguish preview and cancellation from an effective accepted record. Programmatic setters are silent. Display rounding does not mutate stored catalogue coordinates. Reused external arrays should not be treated as mutable reference links to component state. See [Observing calculations](OBSERVING-CALCULATIONS.md) and [Integration](INTEGRATION.md).
