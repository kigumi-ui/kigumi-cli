---
'kigumi': minor
---

### Changed

- **Toast, Toast Item, Number Input**: now Free components. Web Awesome ships them in its Free package, so `kigumi add toast` no longer asks for a Pro licence.
- **Size props**: the long values `small`, `medium` and `large` still work, but the prop comment in every wrapper now marks them as deprecated and names the short value to use (`s`, `m`, `l`). They go in the next major.
- **Skills and `llms.txt`**: examples use the short sizes and the current CSS parts (`button`, `input-wrapper`) instead of the deprecated `base` part, Page is no longer called a Pro component, and `llms.txt` now covers every component.

### Fixed

- **`overrides.css`**: the example comment `kigumi init` writes styles `wa-button::part(button)` instead of the deprecated `base` part.
