import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const cache = new Map<string, string | undefined>();

const readPackageName = (file: string): string | undefined => {
  try {
    const { name } = JSON.parse(readFileSync(file, 'utf8')) as { name?: unknown };
    return typeof name === 'string' ? name : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Get the name of the package that a directory belongs to, which is the one with the nearest `package.json`.
 */
export const getOwnPackageName = (directory: string): string | undefined => {
  if (cache.has(directory)) return cache.get(directory);

  const file = path.join(directory, 'package.json');
  const parent = path.dirname(directory);
  let name: string | undefined;
  if (existsSync(file)) name = readPackageName(file);
  else if (parent !== directory) name = getOwnPackageName(parent);

  cache.set(directory, name);
  return name;
};
