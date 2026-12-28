import { eslintCompatPlugin } from '@oxlint/plugins';

import { noUselessPathSegments } from './rules/no-useless-path-segments';

export default eslintCompatPlugin({
  meta: {
    name: 'praha-import',
  },
  rules: {
    'no-useless-path-segments': noUselessPathSegments,
  },
});
