# Verification

```sh
npm test
npm run test:packages
GITHUB_SHA="$(git rev-parse HEAD)" npm run build
GARNET_SITE=dist CHROME_PATH=/path/to/chromium npm run test:browser
```

| Scope | Evidence |
| --- | --- |
| Contracts and docs | Three standalone entries and proper links; expected frozen exports |
| Browser | Keyboard selection, precision while preserving raw values, real mouse and touch draft/cancel/commit, reduced motion, exposure and angle math |
| Host | Observing card reflects effective frame edits and loads fixture values silently |
| Packages | Four independent offline imports, correct registration and license |
| Pages | Exact revision marker and staged live files, including example and original art |
| Security | Workflow results and native GitHub alert panels independently |
| Release | Original six assets and checksums; tagged scoped package and CDN evidence separate |

Chromium emulation does not certify all browsers or assistive technology. Exact records should identify source and pass/fail, with no test or sensitivity details beyond the necessary evidence. See [Accessibility](ACCESSIBILITY.md) and [Release](../RELEASE.md).
