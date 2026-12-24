---
'kigumi': minor
---

### Added

- **Slider**: `valueFormatter` turns the value into the text the tooltip shows and screen readers announce, such as "20 °C". It is an ordinary prop in React, Vue and Angular (`valueFormatter={fn}`, `:value-formatter="fn"`, `[valueFormatter]="fn"`), typed from the Web Awesome package. Without it, the slider keeps Web Awesome's own number formatting. Run `kigumi update slider` to get it.
