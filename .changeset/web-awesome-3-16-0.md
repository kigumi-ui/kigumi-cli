---
'kigumi': minor
---

### Added

- **Page**: `disable-sticky` names the regions (banner, header, subheader, menu, aside) that scroll with the page instead of sticking
- **Include**: `without-fragment` loads the complete file even when `src` ends in a `#hash`
- **`kigumi upgrade`**: lists new props and deprecations as notes, apart from the breaking changes

### Changed

- **Web Awesome 3.16.0**: `kigumi init` and `kigumi upgrade` install it, with the fixes of 3.15 and 3.16. Some components look slightly different, among them Accordion, Checkbox, Checkbox Group, Copy Button, Dropdown Item, Date Input, Time Input and the charts; Radar and Polar Area Chart hide their scale values by default
- **CSS parts**: parts passed on from inner components have new names, such as `close-button__button` for `close-button__base` on Dialog and Drawer. The old names work until Web Awesome's next major; the comments in each component's CSS file name both

### Deprecated

- **Form controls**: `resetValidity()` (call `setCustomValidity('')`) and `formStateRestoreCallback()` (the browser calls it itself). Both still work and go in the next major
- **Page**: `visiblePixelsInViewport()` (work out the visible height from `getBoundingClientRect()` and `window.innerHeight`). It still works and goes in the next major
