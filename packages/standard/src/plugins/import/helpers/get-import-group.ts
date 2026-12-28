import { isBuiltin } from 'node:module';
import path from 'node:path';

import { getOwnPackageName } from './get-own-package-name';

export type ImportGroup = 'builtin' | 'external' | 'internal' | 'relative' | 'object' | 'type' | 'unknown';

const toPackageName = (specifier: string): string => {
  return specifier.split('/', specifier.startsWith('@') ? 2 : 1).join('/');
};

/**
 * Tell the group of an import from its specifier, without resolving it.
 * Absolute paths belong to no group, so their position is not checked.
 */
export const getImportGroup = (specifier: string, filename: string): ImportGroup | undefined => {
  if (path.isAbsolute(specifier)) return undefined;
  if (/^\.\.?(?:[/\\]|$)/.test(specifier)) return 'relative';
  // Subpath imports of the package itself, such as `#lib/foo`. `#/foo` is an alias like `@/foo`.
  if (/^#[^/]/.test(specifier)) return 'internal';

  const packageName = toPackageName(specifier);
  if (isBuiltin(packageName)) return 'builtin';
  if (/^(?:\w|@[^/]+\/?[^/]+)/.test(specifier)) {
    // A package can import itself by its own name.
    return packageName === getOwnPackageName(path.dirname(filename)) ? 'internal' : 'external';
  }

  // Aliases that cannot be a package name, such as `@/foo` and `~/foo`.
  return 'unknown';
};
