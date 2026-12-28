import type { Comment, ESTree, SourceCode } from '@oxlint/plugins';

type Located = Pick<ESTree.Node, 'loc' | 'range'>;

// These apply to a whole file, or only work above the first statement, so they never move.
const FILE_PRAGMA = /^[\s*/]*@ts-(?:no)?check(?:[\s:]|$)|^\s*\/\s*<(?:reference|amd-module|amd-dependency)/i;

const NEXT_LINE_DIRECTIVE = /^[\s*/]*(?:@ts-(?:expect-error|ignore)(?!\w)|(?:(?:eslint|oxlint)-disable-next-line|biome-ignore|prettier-ignore|type-coverage:ignore-next-line)(?![\w-]))/i;

const isComment = (token: { type: string } | null): token is Comment => {
  return token?.type === 'Line' || token?.type === 'Block';
};

const isOnLine = (comment: Comment, line: number): boolean => {
  return comment.loc.start.line === line && comment.loc.end.line === line;
};

/**
 * The comments directly above a statement, which describe it and move along with it.
 */
const getLeadingComments = (sourceCode: SourceCode, node: ESTree.Node | Comment): Comment[] => {
  const comments: Comment[] = [];
  let below: Located = node;
  let current = sourceCode.getTokenBefore(node, { includeComments: true });
  while (isComment(current) && current.loc.end.line === below.loc.start.line - 1 && !FILE_PRAGMA.test(current.value)) {
    const previous = sourceCode.getTokenBefore(current, { includeComments: true });
    // A comment that follows code on its line belongs to that code.
    if (previous?.loc.end.line === current.loc.start.line) break;

    comments.unshift(current);
    below = current;
    current = previous;
  }

  // Comments that reach the start of the file are its header, such as a license, except for directives.
  if (comments[0] && !sourceCode.getTokenBefore(comments[0])) {
    const index = comments.findIndex((comment) => NEXT_LINE_DIRECTIVE.test(comment.value));
    return index === -1 ? [] : comments.slice(index);
  }
  return comments;
};

/**
 * The end of a statement, including the comments that follow it on the same line.
 */
export const getStatementEnd = (sourceCode: SourceCode, node: ESTree.Node): number => {
  let end = node.range[1];
  let token = sourceCode.getTokenAfter(node, { includeComments: true });
  while (isComment(token) && isOnLine(token, node.loc.end.line)) {
    end = token.range[1];
    token = sourceCode.getTokenAfter(token, { includeComments: true });
  }
  return end;
};

/**
 * The lines a statement takes up together with its comments, including the last line break.
 * Returns `undefined` when the statement shares a line with other code.
 */
export const getLineRange = (sourceCode: SourceCode, node: ESTree.Node): [number, number] | undefined => {
  const { text } = sourceCode;

  let first: ESTree.Node | Comment = node;
  let token = sourceCode.getTokenBefore(node, { includeComments: true });
  while (isComment(token) && isOnLine(token, node.loc.start.line)) {
    first = token;
    token = sourceCode.getTokenBefore(token, { includeComments: true });
  }
  const start = (getLeadingComments(sourceCode, first)[0] ?? first).range[0];
  const lineStart = text.lastIndexOf('\n', start - 1) + 1;
  if (start > 0 && text.slice(lineStart, start).trim() !== '') return undefined;

  const end = getStatementEnd(sourceCode, node);
  const lineBreak = text.indexOf('\n', end);
  const lineEnd = lineBreak === -1 ? text.length : lineBreak + 1;
  if (text.slice(end, lineEnd).trim() !== '') return undefined;

  return [start === 0 ? 0 : lineStart, lineEnd];
};
