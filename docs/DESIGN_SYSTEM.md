# Garnet lacquer and reticle design

![Original finding plate](../assets/sidereal-plate.svg)

The console uses garnet lacquer as a quiet instrument body, brass as a moving boundary or identifying trim, and etched lines for a relative diagram. Text, native selected values and units matter more than the depiction. The art does not assert sky position or actual instrumentation.

| Instrument | Visual layers | Semantic state |
| --- | --- | --- |
| Target Reel | Fixed reticle plate, independent moving marker and short ring | Original record, selected ID and precision |
| Exposure Ledger | Etched time band, moving light boundary, separate idle region | Integration, overhead and total in seconds |
| Azimuth Offset | Static bearing markings, independently moving needle and signal accent | Signed relative angle, not device movement |

Pointer draft movement and accepted target are different; preserve cancellation and keyboard parity. CSS and one-shot transitions should stop at their final pose, never create ongoing work or become a source of numeric truth. Under reduced motion the same output works without the travel. See [Architecture](ARCHITECTURE.md) and [Accessibility](ACCESSIBILITY.md).
