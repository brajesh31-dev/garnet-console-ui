# Accessibility

- **Target Reel:** labeled native target and precision selects, previous and next buttons, and a spoken committed target. The chart's optional pointer interaction has equivalent native controls.
- **Exposure Ledger:** labeled native number inputs and textual integration, overhead, and total. Values and units are available independently of the diagram.
- **Azimuth Offset:** labeled bearing fields, native Swap button, and a status giving direction in words as well as degrees. It does not communicate left/right through color alone.

Every decorative SVG is hidden from assistive technology. Keyboard focus stays on the real controls. Reduced motion removes the decorative travel, pulses and easing without changing the calculations. Tested with keyboard and emulated touchscreen in Chromium; physical devices and assistive-technology speech across platforms are not independently verified.


## Manual app checks

Tab through the named controls under zoom and forced colors. Confirm the active record, precision, exposure outputs and relative angle remain readable without using color or pointer travel. At reduced motion the same accepted and canceled states must remain accessible. Actual speech and focus behavior depend on the embedding browser and reader; use [Compatibility](../COMPATIBILITY.md) and [Support](../SUPPORT.md) for limitations and reports.
