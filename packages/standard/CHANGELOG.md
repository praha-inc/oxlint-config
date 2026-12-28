# @praha/oxlint-config-standard

## 1.1.0

### Minor Changes

- [#275](https://github.com/praha-inc/oxlint-config/pull/275) [`08d3b47`](https://github.com/praha-inc/oxlint-config/commit/08d3b4795f186fde0067e6903c733965278942da) Thanks [@Karibash](https://github.com/Karibash)! - Complete vitest plugin rule configuration

- [#326](https://github.com/praha-inc/oxlint-config/pull/326) [`eda67e7`](https://github.com/praha-inc/oxlint-config/commit/eda67e77e739ce09fed4bd3f86a9779e2c51e111) Thanks [@renovate](https://github.com/apps/renovate)! - Enable the `vitest/padding-around-*` rules added in oxlint v1.99.0. `vitest/padding-around-all` stays off, as it reports the same places as the individual rules.

- [#329](https://github.com/praha-inc/oxlint-config/pull/329) [`3d14660`](https://github.com/praha-inc/oxlint-config/commit/3d14660fa9bfed94f42e454b83e25d5451366fc9) Thanks [@Karibash](https://github.com/Karibash)! - Replace `eslint-plugin-import-x` with bundled versions of its `no-useless-path-segments` and `order` rules. The rule names stay `import-x-js/no-useless-path-segments` and `import-x-js/order`.
  
  - `import-x-js/no-useless-path-segments` does not resolve modules anymore, so it also reports paths that were skipped before, such as `../foo/bar` imported from a TypeScript file inside `foo`.
  - `import-x-js/order` does not check `require()` calls and does not take options anymore. Oxlint stops with an error when a config passes options to it.
  - `import-x/*` settings have no effect anymore.

### Patch Changes

- [#326](https://github.com/praha-inc/oxlint-config/pull/326) [`eda67e7`](https://github.com/praha-inc/oxlint-config/commit/eda67e77e739ce09fed4bd3f86a9779e2c51e111) Thanks [@renovate](https://github.com/apps/renovate)! - Update oxlint peer dependency to ^1.99.0
- Updated dependencies [[`08d3b47`](https://github.com/praha-inc/oxlint-config/commit/08d3b4795f186fde0067e6903c733965278942da), [`eda67e7`](https://github.com/praha-inc/oxlint-config/commit/eda67e77e739ce09fed4bd3f86a9779e2c51e111)]:
  - @praha/oxlint-config-internal@1.1.0

## 1.0.3

### Patch Changes

- [#263](https://github.com/praha-inc/oxlint-config/pull/263) [`321cc02`](https://github.com/praha-inc/oxlint-config/commit/321cc02c5f1d8f7a052577880e911ad460c4f64b) Thanks [@Karibash](https://github.com/Karibash)! - Update dependency @praha/byethrow-oxlint to ^0.13.0

- [#265](https://github.com/praha-inc/oxlint-config/pull/265) [`d99532b`](https://github.com/praha-inc/oxlint-config/commit/d99532b113d5ad54aff6665523ae5d004db084c6) Thanks [@Karibash](https://github.com/Karibash)! - Use built-in unicorn/prefer-export-from and unicorn/prefer-single-call rules instead of the JS plugin versions
- Updated dependencies []:
  - @praha/oxlint-config-internal@1.0.3

## 1.0.2

### Patch Changes

- [#199](https://github.com/praha-inc/oxlint-config/pull/199) [`9258aac`](https://github.com/praha-inc/oxlint-config/commit/9258aac539f61a964f1c3e4b46079bff8636573c) Thanks [@Karibash](https://github.com/Karibash)! - Allow dev abbreviation in unicorn prevent-abbreviations rule
- Updated dependencies []:
  - @praha/oxlint-config-internal@1.0.2

## 1.0.1

### Patch Changes

- [#186](https://github.com/praha-inc/oxlint-config/pull/186) [`56381f5`](https://github.com/praha-inc/oxlint-config/commit/56381f58ee0bef691c053f2623ac14281f86a969) Thanks [@renovate](https://github.com/apps/renovate)! - Update dependency oxlint to v1.79.0

- [#186](https://github.com/praha-inc/oxlint-config/pull/186) [`56381f5`](https://github.com/praha-inc/oxlint-config/commit/56381f58ee0bef691c053f2623ac14281f86a969) Thanks [@renovate](https://github.com/apps/renovate)! - Update oxlint peer dependency to ^1.79.0
- Updated dependencies [[`56381f5`](https://github.com/praha-inc/oxlint-config/commit/56381f58ee0bef691c053f2623ac14281f86a969), [`56381f5`](https://github.com/praha-inc/oxlint-config/commit/56381f58ee0bef691c053f2623ac14281f86a969)]:
  - @praha/oxlint-config-internal@1.0.1

## 1.0.0

### Major Changes

- [`ff01a38`](https://github.com/praha-inc/oxlint-config/commit/ff01a3847f6f276d8423d07beec1830d817e4e1a) Thanks [@Karibash](https://github.com/Karibash)! - First release

- [#151](https://github.com/praha-inc/oxlint-config/pull/151) [`a31aa0b`](https://github.com/praha-inc/oxlint-config/commit/a31aa0b7834384c77c3d14f6816018f6f4c6f3a2) Thanks [@renovate](https://github.com/apps/renovate)! - Require oxlint-tsgolint v7

### Minor Changes

- [#85](https://github.com/praha-inc/oxlint-config/pull/85) [`b6fbc0d`](https://github.com/praha-inc/oxlint-config/commit/b6fbc0d42594686617aeaf4fef1e31d084881c9b) Thanks [@Karibash](https://github.com/Karibash)! - Add @praha/byethrow-oxlint

### Patch Changes

- [#15](https://github.com/praha-inc/oxlint-config/pull/15) [`28f12a4`](https://github.com/praha-inc/oxlint-config/commit/28f12a4a71d34ac3817713766bada0121d3b4222) Thanks [@Karibash](https://github.com/Karibash)! - Disable all oxlint rule categories

- [#31](https://github.com/praha-inc/oxlint-config/pull/31) [`dbdfc31`](https://github.com/praha-inc/oxlint-config/commit/dbdfc31535918b020850b63d2f23e972c4ef4fcb) Thanks [@Karibash](https://github.com/Karibash)! - Allow arg abbreviation in unicorn prevent-abbreviations rule

- [#3](https://github.com/praha-inc/oxlint-config/pull/3) [`2cdf805`](https://github.com/praha-inc/oxlint-config/commit/2cdf805d4a8a0da286d8ad1eabb68eadc2cb6828) Thanks [@Karibash](https://github.com/Karibash)! - Re-release to update reference to @praha/oxlint-config-internal

- [#35](https://github.com/praha-inc/oxlint-config/pull/35) [`3e01baa`](https://github.com/praha-inc/oxlint-config/commit/3e01baae4403567ab69714118af1a5ac08641185) Thanks [@Karibash](https://github.com/Karibash)! - Disable typescript/no-unsafe-assignment rule for test files

- [#71](https://github.com/praha-inc/oxlint-config/pull/71) [`cfd6716`](https://github.com/praha-inc/oxlint-config/commit/cfd671683fe50750daba60488cdc779f495b7e01) Thanks [@renovate](https://github.com/apps/renovate)! - Update oxlint monorepo to v1.68.0

- [#8](https://github.com/praha-inc/oxlint-config/pull/8) [`3e9b209`](https://github.com/praha-inc/oxlint-config/commit/3e9b20997895d7d9a68595127bb32b03d710629e) Thanks [@Karibash](https://github.com/Karibash)! - Move oxlint and oxlint-tsgolint to peerDependencies

- [#10](https://github.com/praha-inc/oxlint-config/pull/10) [`7cf68b9`](https://github.com/praha-inc/oxlint-config/commit/7cf68b9d42adb59e296f8d3bb5ac93d33d25aafb) Thanks [@Karibash](https://github.com/Karibash)! - Disable vitest/require-mock-type-parameters rule

- [#82](https://github.com/praha-inc/oxlint-config/pull/82) [`07fc168`](https://github.com/praha-inc/oxlint-config/commit/07fc168405b7a0942dfd3a7eee925b245caba0c3) Thanks [@Karibash](https://github.com/Karibash)! - Disable unicorn/no-useless-undefined rule

- Updated dependencies [[`cfd6716`](https://github.com/praha-inc/oxlint-config/commit/cfd671683fe50750daba60488cdc779f495b7e01), [`c892331`](https://github.com/praha-inc/oxlint-config/commit/c892331d9215953ce4d8262c3d7ee962c99f7225), [`3e9b209`](https://github.com/praha-inc/oxlint-config/commit/3e9b20997895d7d9a68595127bb32b03d710629e), [`689bd11`](https://github.com/praha-inc/oxlint-config/commit/689bd119d4d55e946b8f0693c3d13ef0e00941e3)]:
  - @praha/oxlint-config-internal@1.0.0

## 1.0.0-beta.7

### Minor Changes

- [#85](https://github.com/praha-inc/oxlint-config/pull/85) [`b6fbc0d`](https://github.com/praha-inc/oxlint-config/commit/b6fbc0d42594686617aeaf4fef1e31d084881c9b) Thanks [@Karibash](https://github.com/Karibash)! - Add @praha/byethrow-oxlint

### Patch Changes

- Updated dependencies []:
  - @praha/oxlint-config-internal@1.0.0-beta.7

## 1.0.0-beta.6

### Patch Changes

- [#71](https://github.com/praha-inc/oxlint-config/pull/71) [`cfd6716`](https://github.com/praha-inc/oxlint-config/commit/cfd671683fe50750daba60488cdc779f495b7e01) Thanks [@renovate](https://github.com/apps/renovate)! - Update oxlint monorepo to v1.68.0

- [#82](https://github.com/praha-inc/oxlint-config/pull/82) [`07fc168`](https://github.com/praha-inc/oxlint-config/commit/07fc168405b7a0942dfd3a7eee925b245caba0c3) Thanks [@Karibash](https://github.com/Karibash)! - Disable unicorn/no-useless-undefined rule

- Updated dependencies [[`cfd6716`](https://github.com/praha-inc/oxlint-config/commit/cfd671683fe50750daba60488cdc779f495b7e01)]:
  - @praha/oxlint-config-internal@1.0.0-beta.6

## 1.0.0-beta.5

### Patch Changes

- [#35](https://github.com/praha-inc/oxlint-config/pull/35) [`3e01baa`](https://github.com/praha-inc/oxlint-config/commit/3e01baae4403567ab69714118af1a5ac08641185) Thanks [@Karibash](https://github.com/Karibash)! - Disable typescript/no-unsafe-assignment rule for test files

- Updated dependencies []:
  - @praha/oxlint-config-internal@1.0.0-beta.5

## 1.0.0-beta.4

### Patch Changes

- [#31](https://github.com/praha-inc/oxlint-config/pull/31) [`dbdfc31`](https://github.com/praha-inc/oxlint-config/commit/dbdfc31535918b020850b63d2f23e972c4ef4fcb) Thanks [@Karibash](https://github.com/Karibash)! - Allow arg abbreviation in unicorn prevent-abbreviations rule

- Updated dependencies []:
  - @praha/oxlint-config-internal@1.0.0-beta.4

## 1.0.0-beta.3

### Patch Changes

- [#15](https://github.com/praha-inc/oxlint-config/pull/15) [`28f12a4`](https://github.com/praha-inc/oxlint-config/commit/28f12a4a71d34ac3817713766bada0121d3b4222) Thanks [@Karibash](https://github.com/Karibash)! - Disable all oxlint rule categories

- [#10](https://github.com/praha-inc/oxlint-config/pull/10) [`7cf68b9`](https://github.com/praha-inc/oxlint-config/commit/7cf68b9d42adb59e296f8d3bb5ac93d33d25aafb) Thanks [@Karibash](https://github.com/Karibash)! - Disable vitest/require-mock-type-parameters rule

- Updated dependencies []:
  - @praha/oxlint-config-internal@1.0.0-beta.3

## 1.0.0-beta.2

### Patch Changes

- [#8](https://github.com/praha-inc/oxlint-config/pull/8) [`3e9b209`](https://github.com/praha-inc/oxlint-config/commit/3e9b20997895d7d9a68595127bb32b03d710629e) Thanks [@Karibash](https://github.com/Karibash)! - Move oxlint and oxlint-tsgolint to peerDependencies

- Updated dependencies [[`3e9b209`](https://github.com/praha-inc/oxlint-config/commit/3e9b20997895d7d9a68595127bb32b03d710629e)]:
  - @praha/oxlint-config-internal@1.0.0-beta.2

## 1.0.0-beta.1

### Patch Changes

- [#3](https://github.com/praha-inc/oxlint-config/pull/3) [`2cdf805`](https://github.com/praha-inc/oxlint-config/commit/2cdf805d4a8a0da286d8ad1eabb68eadc2cb6828) Thanks [@Karibash](https://github.com/Karibash)! - Re-release to update reference to @praha/oxlint-config-internal

- Updated dependencies []:
  - @praha/oxlint-config-internal@1.0.0-beta.1

## 1.0.0-beta.0

### Major Changes

- [`ff01a38`](https://github.com/praha-inc/oxlint-config/commit/ff01a3847f6f276d8423d07beec1830d817e4e1a) Thanks [@Karibash](https://github.com/Karibash)! - First release

### Patch Changes

- Updated dependencies [[`c892331`](https://github.com/praha-inc/oxlint-config/commit/c892331d9215953ce4d8262c3d7ee962c99f7225)]:
  - @praha/oxlint-config-internal@1.0.0-beta.0
