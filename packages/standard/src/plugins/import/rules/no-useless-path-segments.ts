import { existsSync } from 'node:fs';
import path from 'node:path';

import { defineRule } from '@oxlint/plugins';

import type { ESTree } from '@oxlint/plugins';

const EXTENSIONS = ['.ts', '.tsx', '.mts', '.cts', '.d.ts', '.js', '.jsx', '.mjs', '.cjs', '.json'];

const toRelativePath = (value: string): string => {
  const stripped = value.endsWith('/') ? value.slice(0, -1) : value;
  return /^\.\.?(?:\/|$)/.test(stripped) ? stripped : `./${stripped}`;
};

const countParents = (value: string): number => {
  return value.split('/').filter((segment) => segment === '..').length;
};

/**
 * Whether a module file sits next to the directory of the same name.
 * `./foo/` always means the directory, while `./foo` prefers `./foo.ts`, so the two are not interchangeable.
 */
const hasSiblingModule = (directory: string, importPath: string): boolean => {
  // `.` and `..` are always directories.
  if (/(?:^|\/)\.\.?$/.test(importPath)) return false;

  const target = path.resolve(directory, importPath);
  return EXTENSIONS.some((extension) => existsSync(`${target}${extension}`));
};

const getProposedPath = (importPath: string, filename: string): string | undefined => {
  const directory = path.dirname(filename);
  const normalized = toRelativePath(path.posix.normalize(importPath));

  // A path that ends in `/`, `/.` or `/..` always means a directory.
  // The trailing slash has to stay when a module file has the same name.
  const needsSlash = /\/\.{0,2}$/.test(importPath) && hasSiblingModule(directory, normalized);
  const suffix = needsSlash ? '/' : '';
  if (`${normalized}${suffix}` !== importPath) return `${normalized}${suffix}`;

  // Only a path that climbs up can come back down into a directory it has just left.
  if (!importPath.startsWith('../')) return undefined;

  const relative = path.relative(directory, path.resolve(directory, normalized)).replaceAll(path.sep, '/');
  const shortest = toRelativePath(relative || '.');
  if (countParents(shortest) >= countParents(normalized)) return undefined;

  const isAncestor = shortest === '.' || shortest.endsWith('..');
  if (!isAncestor) return `${shortest}${suffix}`;

  // `../foo` inside `foo` may be the file `../foo.ts` instead of the current directory.
  return !needsSlash && hasSiblingModule(directory, normalized) ? undefined : shortest;
};

export const noUselessPathSegments = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow unnecessary path segments in import statements',
    },
    messages: {
      useless: 'Useless path segments for "{{importPath}}", should be "{{proposedPath}}"',
    },
    fixable: 'code',
  },
  createOnce: (context) => {
    const check = (source: ESTree.Expression | null): void => {
      if (source?.type !== 'Literal' || typeof source.value !== 'string') return;

      const importPath = source.value;
      // A leading dot alone does not make a path relative, as in `.prisma/client`.
      if (!/^\.\.?(?:\/|$)/.test(importPath)) return;
      // Slashes and dots in a query or a hash are not path segments.
      if (/[#?]/.test(importPath)) return;

      const proposedPath = getProposedPath(importPath, context.physicalFilename);
      if (proposedPath === undefined) return;

      context.report({
        node: source,
        messageId: 'useless',
        data: { importPath, proposedPath },
        fix: (fixer) => fixer.replaceText(source, JSON.stringify(proposedPath)),
      });
    };

    return {
      ImportDeclaration: (node) => {
        check(node.source);
      },
      ImportExpression: (node) => {
        check(node.source);
      },
      TSImportEqualsDeclaration: (node) => {
        if (node.moduleReference.type !== 'TSExternalModuleReference') return;
        check(node.moduleReference.expression);
      },
      ExportNamedDeclaration: (node) => {
        check(node.source);
      },
      ExportAllDeclaration: (node) => {
        check(node.source);
      },
    };
  },
});
