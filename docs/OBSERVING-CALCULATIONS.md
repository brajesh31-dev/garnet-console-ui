# Observing calculations and units

The built-in catalogue is fictional. Right ascension is hours in [0, 24) and declination is degrees in [−90, 90]. Give every record a unique string ID. Up to 15 valid records are maintained. The readout can display zero to three decimals; a displayed rounded 24 h wraps to 0 h without changing raw right ascension. The polar drawing is an illustration, not a coordinate transform for a telescope.

## Exposure arithmetic

Frames are an integer from 1 through 999. Exposure and gap are seconds with tenths precision, within 0.1–900 and 0–120 respectively. Read integration, overhead and total separately. Only the gaps *between* consecutive frames count. The ledger does not model camera hardware, write times, guiding, or other real capture effects.

| Fictional plan | Integration | Gap overhead | Total |
| --- | --- | --- | --- |
| 1 frame at 12.5 with 1.5 gap | 12.5 s | 0.0 s | 12.5 s |
| 4 frames at 12.5 with 1.5 gap | 50.0 s | 4.5 s | 54.5 s |
| 3 frames at 0.1 with 0.2 gap | 0.3 s | 0.4 s | 0.7 s |

## Relative angle display

The component normalizes each example bearing to [0, 360) and retains tenths of a degree. It reports the shortest signed relative angular change; positive is clockwise and a 180° tie is labeled clockwise. The tool applies no magnetic, site, horizon or instrument calibration. It is not a real-world pointing or navigation rule. See [Limitations](../DISCLAIMER.md).
