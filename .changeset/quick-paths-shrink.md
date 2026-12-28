---
"@praha/oxlint-config-standard": minor
---

Replace `eslint-plugin-import-x` with bundled versions of its `no-useless-path-segments` and `order` rules. The rule names stay `import-x-js/no-useless-path-segments` and `import-x-js/order`.

- `import-x-js/no-useless-path-segments` does not resolve modules anymore, so it also reports paths that were skipped before, such as `../foo/bar` imported from a TypeScript file inside `foo`.
- `import-x-js/order` does not take options and does not check `require()` calls anymore.
- `import-x/*` settings have no effect anymore.
