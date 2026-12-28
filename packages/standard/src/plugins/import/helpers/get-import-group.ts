import { isBuiltin } from 'node:module';
import path from 'node:path';

export type ImportGroup = 'builtin' | 'external' | 'internal' | 'relative' | 'object' | 'type' | 'unknown';

const getPackageName = (specifier: string): string => {
  return specifier.split('/', specifier.startsWith('@') ? 2 : 1).join('/');
};

/**
 * Tell the group of an import from its specifier alone, without resolving it.
 * Absolute paths belong to no group, so their position is not checked.
 */
export const getImportGroup = (specifier: string): ImportGroup | undefined => {
  if (path.isAbsolute(specifier)) return undefined;
  if (/^\.\.?(?:[/\\]|$)/.test(specifier)) return 'relative';
  // Subpath imports of the package itself, such as `#lib/foo`. `#/foo` is an alias like `@/foo`.
  if (/^#[^/]/.test(specifier)) return 'internal';
  if (isBuiltin(getPackageName(specifier))) return 'builtin';
  if (/^(?:\w|@[^/]+\/?[^/]+)/.test(specifier)) return 'external';
  // Aliases that cannot be a package name, such as `@/foo` and `~/foo`.
  return 'unknown';
};
