---
'kigumi': patch
---

### Fixed

- **Focus and blur**: Color Picker reports blur when the user leaves its hex field, and Slider, in React also Rich Text Editor, reports focus and blur once instead of twice. In Angular, Color Picker and Radio Group now count as touched when the user leaves them. The handlers receive the browser's `focusin` and `focusout` events (except on `<wa-dropdown-item>` in Angular), so code that reads `event.type`, or a test that dispatches `blur` on the element, has to use those names. Run `kigumi update` to get it for components you already have.
