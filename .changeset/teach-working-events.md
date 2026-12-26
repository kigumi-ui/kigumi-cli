---
'kigumi': patch
---

### Fixed

- **llms.txt**: React event props are named as the wrappers expose them (`onAfterHide`, `onInvalid`), not `onWaAfterHide`; Page lists no events, since it has none; Dialog and Drawer examples close through `open` and list no `show()` or `requestClose()`, which are private
- **Skills**: Angular Dialog, Drawer and Dropdown outputs are `(show)` and `(hide)`; `(showEvent)` and `(hideEvent)` are taught only where the component has a public `show()` or `hide()` method
- **Skills**: Dialog and Drawer close through their `open` state or a `data-dialog="close"` button, not `requestClose()`, which the wrappers do not expose
- **Skills**: the Vue skill uses the `slot` attribute throughout and no longer says Kigumi wrappers lack `v-model`; the paginated table uses `Option` inside `Select` and describes the summary Pagination prints; the layout skill shows how to pin content to the bottom of a sidebar and no longer halves the flank with `flex: 1`; the conversion skills rename old `prefix`/`suffix` slots; the API surfaces drop Dialog and Drawer's private methods
