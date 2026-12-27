---
'kigumi': minor
---

### Added

- **Angular**: Tabs, Accordion, Carousel, Stepper, Breadcrumb, Dropdown, Toast, nested Tree Items and Video Playlist now recognise their children. Write the child with its Web Awesome tag, for example `<wa-tab panel="a">` inside `<k-tab-group>`, and import `TabComponent` as before. This applies to Accordion Item, Breadcrumb Item, Carousel Item, Dropdown Item, Step, Tab, Tab Panel, Toast Item and Tree Item, and to Video inside a Video Playlist. On the new tag a native event such as `focus` reaches `(focus)` in a template, but not `item.focus.subscribe()` in a class. Run `kigumi update` to get the new components.

### Deprecated

- **Angular**: The old child tags `<k-accordion-item>`, `<k-breadcrumb-item>`, `<k-carousel-item>`, `<k-dropdown-item>`, `<k-step>`, `<k-tab>`, `<k-tab-panel>`, `<k-toast-item>` and `<k-tree-item>` work as before and are removed in the next major. `<k-video>` stays for a video on its own.
