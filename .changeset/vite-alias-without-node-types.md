---
'kigumi': patch
---

### Fixed

- **init**: A React or Vue project created with Vite 6 or 7 builds again after `kigumi init`. The `@/` alias in `vite.config` is now `'/src'`, which needs neither Node imports nor `@types/node`. A config that sets its own `root` still gets an absolute path. If you set the root elsewhere, such as `vite build web`, point the alias at your `src` folder yourself.
