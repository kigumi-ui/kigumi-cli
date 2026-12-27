---
'kigumi': patch
---

### Fixed

- **React without TypeScript**: Event handlers that were never called now are: `onInvalid` on Button, File Input, Input, Number Input and Rating, `onClear` on Input and `onBeforeinput` on Number Input. On React 18, `onChange` on Checkbox, Color Picker and Comparison too. On React 19, those three now pass `onChange` the browser's own event, as the other components do, so read `event` instead of `event.nativeEvent`. Run `kigumi update` to get it for components you already have.
