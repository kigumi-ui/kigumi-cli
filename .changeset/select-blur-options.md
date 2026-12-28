---
'kigumi': patch
---

### Fixed

- **Select and Combobox**: Opening the list and choosing an option no longer reports focus and blur, so a check on blur waits until the user has left the field. Select now also reports blur when the user leaves while its list is open. Focus can then sit on an option, so read the control from `event.currentTarget` in a blur handler, not from `event.target`. Run `kigumi update` to get it for components you already have.
