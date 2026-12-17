---
"ui5-tooling-modules": patch
---

Default the protocol of the `https` polyfill to `https:`. The upstream polyfill of `rollup-plugin-polyfill-node` is identical to the `http` polyfill and used protocol-relative URLs, so e.g. `https.get({ host })` issued `http://` requests when the app was served via `http://` (like the local development server). A project-specific `_polyfill-overrides_/https.js` still takes precedence.
