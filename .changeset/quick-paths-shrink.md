---
"@praha/oxlint-config-standard": minor
---

Replace `import-x-js/no-useless-path-segments` with the bundled `praha-import/no-useless-path-segments` rule. Update disable comments and rule overrides that use the old name.

The new rule does not resolve modules, so it also reports paths that the old rule skipped, such as `../foo/bar` imported from a TypeScript file inside `foo`.
