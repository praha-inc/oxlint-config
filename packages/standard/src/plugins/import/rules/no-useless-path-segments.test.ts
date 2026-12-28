import path from 'node:path';

import { ruleTester } from '../../../tester';
import { noUselessPathSegments } from './no-useless-path-segments';

// `bar.ts` and `bar/index.ts` both exist here, so `./bar` and `./bar/` are different modules.
const fixtures = path.resolve(import.meta.dirname, '../../../../fixtures');
const filename = path.join(fixtures, 'foo.ts');

const useless = (importPath: string, proposedPath: string) => [
  { messageId: 'useless', data: { importPath, proposedPath } },
];

// The cases follow the tests of `no-useless-path-segments` in eslint-plugin-import-x v4.20.4,
// without the ones for the `commonjs` and `noUselessIndex` options, which this rule does not have.
// @see: https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.4/test/rules/no-useless-path-segments.spec.ts
// oxlint-disable-next-line vitest/require-hook
ruleTester.run('no-useless-path-segments', noUselessPathSegments, {
  valid: [
    // CommonJS modules are not checked
    { filename, code: 'require("./../fixtures/malformed.js")' },

    // ES modules
    { filename, code: 'import "./malformed.js"' },
    { filename, code: 'import "./test-module"' },
    { filename, code: 'import "./bar/"' },
    { filename, code: 'import "."' },
    { filename, code: 'import ".."' },
    { filename, code: 'import fs from "fs"' },
    { filename, code: 'import ".prisma/client"' },
    { filename, code: 'import "../index"' },
    { filename, code: 'import "@/importType/index"' },
    { filename, code: 'import "../other/malformed"' },
    { filename, code: 'import "../../fixtures/malformed"' },
    { filename, code: 'import "./malformed?path=a//b"' },
    { filename, code: 'import "./malformed#a/../b"' },
    { filename, code: 'export const foo = 1' },
    { filename, code: 'export { foo } from "./malformed"' },
    { filename, code: 'export * from "./malformed"' },

    // Import assignments
    { filename, code: 'import foo = require("./malformed")' },
    { filename, code: 'import foo = bar.baz' },

    // Dynamic imports
    { filename, code: 'import(".")' },
    { filename, code: 'import("..")' },
    { filename, code: 'import("fs").then(function(fs) {})' },
    { filename, code: 'import(foo)' },
    { filename, code: 'import(`.//${foo}`)' },

    // `../bar` is `bar.ts`, not the directory of the current file
    { filename: path.join(fixtures, 'bar/foo.ts'), code: 'import "../bar"' },
  ],
  invalid: [
    // ES modules
    {
      filename,
      code: 'import "./../fixtures/malformed.js"',
      output: 'import "../fixtures/malformed.js"',
      errors: useless('./../fixtures/malformed.js', '../fixtures/malformed.js'),
    },
    {
      filename,
      code: 'import "./../fixtures/malformed"',
      output: 'import "../fixtures/malformed"',
      errors: useless('./../fixtures/malformed', '../fixtures/malformed'),
    },
    {
      filename,
      code: 'import "../fixtures/malformed.js"',
      output: 'import "./malformed.js"',
      errors: useless('../fixtures/malformed.js', './malformed.js'),
    },
    {
      filename,
      code: 'import "../fixtures/malformed"',
      output: 'import "./malformed"',
      errors: useless('../fixtures/malformed', './malformed'),
    },
    {
      filename,
      code: 'import "./test-module/"',
      output: 'import "./test-module"',
      errors: useless('./test-module/', './test-module'),
    },
    {
      filename,
      code: 'import "./"',
      output: 'import "."',
      errors: useless('./', '.'),
    },
    {
      filename,
      code: 'import "../"',
      output: 'import ".."',
      errors: useless('../', '..'),
    },
    {
      filename,
      code: 'import "./deep//a"',
      output: 'import "./deep/a"',
      errors: useless('./deep//a', './deep/a'),
    },
    {
      filename,
      code: 'import type { Foo } from "./deep//a"',
      output: 'import type { Foo } from "./deep/a"',
      errors: useless('./deep//a', './deep/a'),
    },
    {
      filename,
      code: 'import "./test-module/."',
      output: 'import "./test-module"',
      errors: useless('./test-module/.', './test-module'),
    },

    // Paths that leave the directory of the file and come back
    {
      filename: path.join(fixtures, 'deep/nested/foo.ts'),
      code: 'import "../../deep/a"',
      output: 'import "../a"',
      errors: useless('../../deep/a', '../a'),
    },
    {
      filename: path.join(fixtures, 'deep/foo.ts'),
      code: 'import "../deep"',
      output: 'import "."',
      errors: useless('../deep', '.'),
    },

    // The trailing slash stays when it tells `bar/index.ts` from `bar.ts`
    {
      filename,
      code: 'import ".//bar/"',
      output: 'import "./bar/"',
      errors: useless('.//bar/', './bar/'),
    },
    {
      filename,
      code: 'import "./bar/."',
      output: 'import "./bar/"',
      errors: useless('./bar/.', './bar/'),
    },
    {
      filename,
      code: 'import "./bar/nested/.."',
      output: 'import "./bar/"',
      errors: useless('./bar/nested/..', './bar/'),
    },
    {
      filename,
      code: 'import "../fixtures/bar/"',
      output: 'import "./bar/"',
      errors: useless('../fixtures/bar/', './bar/'),
    },
    {
      filename: path.join(fixtures, 'bar/foo.ts'),
      code: 'import "../bar/"',
      output: 'import "."',
      errors: useless('../bar/', '.'),
    },

    // `.` is the current directory, even though `bar.ts` is next to it
    {
      filename: path.join(fixtures, 'bar/foo.ts'),
      code: 'import "./"',
      output: 'import "."',
      errors: useless('./', '.'),
    },

    // Re-exports
    {
      filename,
      code: 'export { foo } from "./deep//a"',
      output: 'export { foo } from "./deep/a"',
      errors: useless('./deep//a', './deep/a'),
    },
    {
      filename,
      code: 'export * from "./deep//a"',
      output: 'export * from "./deep/a"',
      errors: useless('./deep//a', './deep/a'),
    },

    // Import assignments
    {
      filename,
      code: 'import foo = require("./deep//a")',
      output: 'import foo = require("./deep/a")',
      errors: useless('./deep//a', './deep/a'),
    },

    // Dynamic imports
    {
      filename,
      code: 'import("./")',
      output: 'import(".")',
      errors: useless('./', '.'),
    },
    {
      filename,
      code: 'import("../")',
      output: 'import("..")',
      errors: useless('../', '..'),
    },
    {
      filename,
      code: 'import("./deep//a")',
      output: 'import("./deep/a")',
      errors: useless('./deep//a', './deep/a'),
    },
  ],
});
