import { eslintCompatPlugin } from '@oxlint/plugins';

import { noUselessPathSegments } from './rules/no-useless-path-segments';
import { order } from './rules/order';

export default eslintCompatPlugin({
  meta: {
    name: 'import-x-js',
  },
  rules: {
    'no-useless-path-segments': noUselessPathSegments,
    'order': order,
  },
});
