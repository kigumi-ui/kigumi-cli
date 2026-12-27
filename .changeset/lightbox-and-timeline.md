---
'kigumi': minor
---

### Added

- **Lightbox, Lightbox Item**: Shows the images and videos of a gallery full screen, with captions, thumbnails and zoom. A click on a thumbnail opens it; `open`, `index`, `next()`, `previous()`, `zoomIn()` and `zoomOut()` do it from code, and Vue has `v-model:open`. Slots take your own icons and toolbar buttons. Run `kigumi add lightbox lightbox-item`. Experimental in Web Awesome: a minor release may still change it.
- **Timeline, Timeline Item**: Lists events along a horizontal or vertical line, with variants, icons and content on the opposite side. In Angular, write the items as `<wa-timeline-item>` inside `<k-timeline>`. Run `kigumi add timeline timeline-item`. Experimental in Web Awesome: a minor release may still change it.
