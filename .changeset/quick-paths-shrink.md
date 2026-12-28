---
"@praha/oxlint-config-standard": minor
---

Replace `eslint-plugin-import-x` with bundled versions of its `no-useless-path-segments` and `order` rules. The rule names stay `import-x-js/no-useless-path-segments` and `import-x-js/order`.

- `import-x-js/no-useless-path-segments` does not resolve modules anymore, so it also reports paths that were skipped before, such as `../foo/bar` imported from a TypeScript file inside `foo`.
- `import-x-js/order` does not check `require()` calls and does not take options anymore. Oxlint stops with an error when a config passes options to it.
- `import-x/*` settings have no effect anymore.
