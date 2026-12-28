import path from 'node:path';

import dedent from 'dedent';

import { ruleTester } from '../../../tester';
import { order } from './order';

// The nearest `package.json` of this file has the name `@fixtures/self`.
const filename = path.resolve(import.meta.dirname, '../../../../fixtures/self/nested/foo.ts');

const wrongOrder = (secondImport: string, direction: 'before' | 'after', firstImport: string) => ({
  messageId: 'order',
  data: { secondImport, order: direction, firstImport },
});
const missingLine = { messageId: 'oneLineBetweenGroups' };
const extraLine = { messageId: 'noLineWithinGroup' };

// The cases follow the tests of `order` in eslint-plugin-import-x v4.20.4 that apply to the fixed convention of this rule.
// @see: https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.4/test/rules/order.spec.ts
// oxlint-disable-next-line vitest/require-hook
ruleTester.run('order', order, {
  valid: [
    // All groups in order
    dedent`
      import fs from 'node:fs';
      import path from 'path';

      import scoped from '@scope/package';
      import { describe } from 'vitest';

      import lib from '#lib/foo';

      import index from '.';
      import parent from '../parent';
      import sibling from './sibling';

      import object = Namespace.object;

      import type { Type } from 'vitest';

      import hash from '#/foo';
      import alias from '@/foo';
      import home from '~/foo';
    `,
    // The own package is internal
    {
      filename,
      code: dedent`
        import other from '@fixtures/self-other';
        import { describe } from 'vitest';

        import self from '@fixtures/self';
        import foo from '@fixtures/self/foo';

        import sibling from './sibling';
      `,
    },
    // A single import
    'import fs from "fs";',
    // Case is ignored
    dedent`
      import a from 'a';
      import B from 'B';
      import c from 'c';
    `,
    // Segments are compared one by one
    dedent`
      import a from 'foo';
      import b from 'foo/bar';
      import c from 'foo-bar';
    `,
    // Imports of the same module are not ordered
    dedent`
      import { b } from 'foo';
      import { a } from 'foo';
    `,
    // Side effect imports are ignored
    dedent`
      import './side-effect';
      import fs from 'fs';
      import 'another-side-effect';
    `,
    // Absolute paths are ignored
    dedent`
      import b from '/b';
      import fs from 'fs';
      import a from '/a';
    `,
    // CommonJS modules are ignored
    dedent`
      const b = require('b');
      const a = require('a');
    `,
    // Import assignments
    dedent`
      import fs = require('fs');

      import a = require('a');

      import b = a.b;
    `,
    // An exported import assignment is an export
    dedent`
      export import b = Foo.b;
      import fs from 'fs';
    `,
    // Each module block is checked on its own
    dedent`
      import b from 'b';

      declare module 'foo' {
        import a from 'a';
      }
    `,
  ],
  invalid: [
    // Groups
    {
      code: dedent`
        import a from 'a';

        import fs from 'fs';
        // end
      `,
      output: dedent`
        import fs from 'fs';
        import a from 'a';

        // end
      `,
      errors: [wrongOrder('`fs` import', 'before', 'import of `a`')],
    },
    {
      code: dedent`
        import type { A } from 'a';

        import b from './b';
        // end
      `,
      output: dedent`
        import b from './b';
        import type { A } from 'a';

        // end
      `,
      errors: [wrongOrder('`./b` import', 'before', 'type import of `a`')],
    },
    {
      code: dedent`
        import a from '@/a';

        import b from './b';
        // end
      `,
      output: dedent`
        import b from './b';
        import a from '@/a';

        // end
      `,
      errors: [wrongOrder('`./b` import', 'before', 'import of `@/a`')],
    },

    {
      filename,
      code: dedent`
        import self from '@fixtures/self/foo';

        import { describe } from 'vitest';
        // end
      `,
      output: dedent`
        import { describe } from 'vitest';
        import self from '@fixtures/self/foo';

        // end
      `,
      errors: [wrongOrder('`vitest` import', 'before', 'import of `@fixtures/self/foo`')],
    },

    // Alphabetical order
    {
      code: dedent`
        import b from 'b';
        import a from 'a';
        // end
      `,
      output: dedent`
        import a from 'a';
        import b from 'b';
        // end
      `,
      errors: [wrongOrder('`a` import', 'before', 'import of `b`')],
    },
    // The direction with fewer moves is reported
    {
      code: dedent`
        import c from 'c';
        import a from 'a';
        import b from 'b';
        // end
      `,
      output: dedent`
        import a from 'a';
        import b from 'b';
        import c from 'c';
        // end
      `,
      errors: [wrongOrder('`c` import', 'after', 'import of `b`')],
    },
    // One fix moves all imports
    {
      code: dedent`
        import d from 'd';
        import c from 'c';
        import b from 'b';
        import a from 'a';
        // end
      `,
      output: dedent`
        import a from 'a';
        import b from 'b';
        import c from 'c';
        import d from 'd';
        // end
      `,
      errors: [
        wrongOrder('`c` import', 'before', 'import of `d`'),
        wrongOrder('`b` import', 'before', 'import of `d`'),
        wrongOrder('`a` import', 'before', 'import of `d`'),
      ],
    },
    // `./` and `../` share a group
    {
      code: dedent`
        import b from './b';
        import a from '../a';
        // end
      `,
      output: dedent`
        import a from '../a';
        import b from './b';
        // end
      `,
      errors: [wrongOrder('`../a` import', 'before', 'import of `./b`')],
    },
    // Import assignments
    {
      code: dedent`
        import b = require('b');
        import a = require('a');
        // end
      `,
      output: dedent`
        import a = require('a');
        import b = require('b');
        // end
      `,
      errors: [wrongOrder('`a` import', 'before', 'import of `b`')],
    },
    // Module blocks
    {
      code: dedent`
        declare module 'foo' {
          import b from 'b';
          import a from 'a';
        }
      `,
      output: dedent`
        declare module 'foo' {
          import a from 'a';
          import b from 'b';
        }
      `,
      errors: [wrongOrder('`a` import', 'before', 'import of `b`')],
    },

    // Comments move with their import
    {
      code: dedent`
        import c from 'c';
        // about b
        // @ts-expect-error
        import b from 'b'; // trailing b
        /**
         * about a
         */
        /* inline */ import a from 'a'; /* trailing a */
        // end
      `,
      output: dedent`
        /**
         * about a
         */
        /* inline */ import a from 'a'; /* trailing a */
        // about b
        // @ts-expect-error
        import b from 'b'; // trailing b
        import c from 'c';
        // end
      `,
      errors: [
        wrongOrder('`b` import', 'before', 'import of `c`'),
        wrongOrder('`a` import', 'before', 'import of `c`'),
      ],
    },
    // The header of a file stays at the top
    {
      code: dedent`
        // license
        import b from 'b';
        import a from 'a';
        // end
      `,
      output: dedent`
        // license
        import a from 'a';
        import b from 'b';
        // end
      `,
      errors: [wrongOrder('`a` import', 'before', 'import of `b`')],
    },
    // A directive at the top of a file still moves
    {
      code: dedent`
        // license
        // eslint-disable-next-line no-undef
        import b from 'b';
        import a from 'a';
        // end
      `,
      output: dedent`
        // license
        import a from 'a';
        // eslint-disable-next-line no-undef
        import b from 'b';
        // end
      `,
      errors: [wrongOrder('`a` import', 'before', 'import of `b`')],
    },
    // Pragmas for the whole file never move
    {
      code: dedent`
        import b from 'b';
        // @ts-nocheck
        import a from 'a';
        // end
      `,
      output: dedent`
        import a from 'a';
        import b from 'b';
        // @ts-nocheck
        // end
      `,
      errors: [wrongOrder('`a` import', 'before', 'import of `b`')],
    },
    // Line breaks are kept
    {
      code: 'import b from \'b\';\r\nimport a from \'a\';',
      output: 'import a from \'a\';\r\nimport b from \'b\';\r\n',
      errors: [wrongOrder('`a` import', 'before', 'import of `b`')],
    },
    {
      code: 'import c from \'c\';\nimport a from \'a\';\nimport b from \'b\';',
      output: 'import a from \'a\';\nimport b from \'b\';\nimport c from \'c\';\n',
      errors: [wrongOrder('`c` import', 'after', 'import of `b`')],
    },

    // Each report has its own fix when one of them may be disabled
    {
      code: dedent`
        import c from 'c';
        // oxlint-disable-next-line rule-to-test/order
        import b from 'b';
        import a from 'a';
        // end
      `,
      output: dedent`
        // oxlint-disable-next-line rule-to-test/order
        import b from 'b';
        import c from 'c';
        import a from 'a';
        // end
      `,
      errors: [
        wrongOrder('`b` import', 'before', 'import of `c`'),
        wrongOrder('`a` import', 'before', 'import of `c`'),
      ],
    },

    // No fix across code that is not an import
    {
      code: dedent`
        import b from 'b';
        import './side-effect';
        import a from 'a';
      `,
      output: null,
      errors: [wrongOrder('`a` import', 'before', 'import of `b`')],
    },
    {
      code: dedent`
        import b from 'b';
        foo();
        import a from 'a';
      `,
      output: null,
      errors: [wrongOrder('`a` import', 'before', 'import of `b`')],
    },
    // No fix for imports that share a line with other code
    {
      code: 'import b from \'b\'; import a from \'a\';',
      output: null,
      errors: [wrongOrder('`a` import', 'before', 'import of `b`')],
    },
    {
      code: dedent`
        import b from 'b'
        import a from 'a';[1].map(String)
      `,
      output: null,
      errors: [wrongOrder('`a` import', 'before', 'import of `b`')],
    },

    // Empty lines between groups
    {
      code: dedent`
        import fs from 'fs'; // trailing
        import a from 'a';
        import b from './b';
      `,
      output: dedent`
        import fs from 'fs'; // trailing

        import a from 'a';

        import b from './b';
      `,
      errors: [missingLine, missingLine],
    },
    {
      code: dedent`
        import fs from 'fs';
        // comment
        import a from 'a';
      `,
      output: dedent`
        import fs from 'fs';

        // comment
        import a from 'a';
      `,
      errors: [missingLine],
    },
    // Empty lines within a group
    {
      code: dedent`
        import a from 'a';


        import b from 'b';
      `,
      output: dedent`
        import a from 'a';
        import b from 'b';
      `,
      errors: [extraLine],
    },
    {
      code: dedent`
        import a from 'a';

        // comment

        import b from 'b';
      `,
      output: null,
      errors: [extraLine],
    },
  ],
});
