---
'kigumi': minor
---

### Added

- **Combobox**: `filter` decides which options stay while the user types, and `dataSource` loads them from your server. In React, keep `dataSource` the same function between renders: a new one loads again while the list is open
- **Date Picker, Date Input**: `isDateDisabled` blocks single days, such as holidays, and `dayContent` replaces what a day shows. In Date Input both apply to the popup calendar; a typed date is not checked
- **Animation**: `keyframes` takes your own keyframes in place of a built-in animation. In React, keep it the same array between renders: a new one restarts the animation
