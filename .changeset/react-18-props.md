---
'kigumi': patch
---

### Fixed

- **React 18**: `disabled={false}`, `checked={false}` and other on/off props set to `false` now mean off. Before, `<Button disabled={isSaving}>` stayed disabled after saving, and `<Checkbox checked={false}>` started checked. Run `kigumi update` to get it for components you already have. React 19 was not affected.
- **React 18**: Form fields follow a new `value` or `checked` after the user has changed them, so `setText('')` empties a Textarea again. This applies to Checkbox, Color Picker, Date Input, Input, Known Date, Number Input, OTP Input, Radio Group, Slider, Switch, Tag Input, Textarea and Time Input. Run `kigumi update` to get it for components you already have.
