const compareStrings = (a: string, b: string): number => {
  if (a === b) return 0;
  return a < b ? -1 : 1;
};

const isDots = (segment: string | undefined): boolean => segment === '.' || segment === '..';

/**
 * Compare two specifiers segment by segment, ignoring case, so that `foo/bar` comes before `foo-bar`.
 */
export const compareSpecifiers = (left: string, right: string): number => {
  const a = left.toLowerCase();
  const b = right.toLowerCase();
  const aSegments = a.split('/');
  const bSegments = b.split('/');

  // `./foo` and `../foo` share a group, so they are compared as a whole to keep the order transitive.
  if (isDots(aSegments[0]) && isDots(bSegments[0]) && aSegments[0] !== bSegments[0]) return compareStrings(a, b);

  for (const [index, segment] of aSegments.entries()) {
    const other = bSegments[index];
    if (other === undefined) return 1;

    const result = compareStrings(segment, other);
    if (result !== 0) return result;
  }
  return aSegments.length - bSegments.length;
};
