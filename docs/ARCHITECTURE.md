# Architecture

Target Reel keeps catalogue records, the committed target ID, and the active pointer draft separate. Native form controls remain available throughout. The polar drawing projects right ascension to angle and declination to radius while the accessible readout uses the original coordinate values.

```mermaid
flowchart LR
  Catalog[Source records] --> Format[Numeric readout]
  Catalog --> Plot[Polar illustration]
  Pointer[Captured pointer] --> Draft[Nearest target preview]
  Draft -->|release| Commit[Set selected ID]
  Draft -->|cancel| Revert[Restore selected ID]
  Native[Native select and buttons] --> Commit
  Commit --> Format
  Precision[Display precision] --> Format
```

Pointer responses are event-driven. CSS handles visual movement, and a one-shot Web Animation gives the selected reticle its commit cue. Neither accessibility nor input requires animation. The standalone entry and packaged module share one script with no runtime dependencies.

The Exposure Ledger validates the plan independently of the SVG; its outputs and light band are calculated from the same integration and gap seconds. A system consuming its event gets the whole plan and result, not a DOM snapshot.

Azimuth Offset stores absolute headings and derives a signed offset in integer tenths of a degree before formatting. It normalizes inputs before subtraction and defines the exact 180° tie. The measuring rail visualizes that result; it has no control link to mounted hardware.


## Integrate accepted state

The [observing card](../examples/observing-card/index.html) listens for an accepted selection and for whole exposure-plan results, but not for temporary chart previews. Its preset uses silent writes. Both drawing and links are tested from the static build; a GitHub markup preview is not proof that a referenced file was copied to Pages. The packaged source has no runtime dependencies. See [Integration](INTEGRATION.md) and [Verification](VERIFICATION.md).
