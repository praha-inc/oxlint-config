import { defineRule } from '@oxlint/plugins';

import { compareSpecifiers } from '../helpers/compare-specifiers';
import { getImportGroup } from '../helpers/get-import-group';
import { getLineRange, getStatementEnd } from '../helpers/get-line-range';

import type { ImportGroup } from '../helpers/get-import-group';
import type { Context, ESTree, SourceCode } from '@oxlint/plugins';

type ImportNode = ESTree.ImportDeclaration | ESTree.TSImportEqualsDeclaration;

type ImportEntry = {
  node: ImportNode;
  specifier: string;
  label: string;
  group: ImportGroup;
  position: number;
};

type Move = {
  entry: ImportEntry;
  target: ImportEntry;
};

type Direction = 'before' | 'after';

type Edit = {
  start: number;
  end: number;
  text: string;
};

const GROUPS: ImportGroup[] = ['builtin', 'external', 'internal', 'relative', 'object', 'type', 'unknown'];

const toEntry = ({ sourceCode, physicalFilename }: Context, node: ESTree.Node): ImportEntry | undefined => {
  if (node.type === 'ImportDeclaration') {
    // The position of a side effect import matters, so it is left where it is.
    if (node.specifiers.length === 0) return undefined;

    const specifier = node.source.value;
    const group = node.importKind === 'type' ? 'type' : getImportGroup(specifier, physicalFilename);
    return group && { node, specifier, label: specifier, group, position: 0 };
  }

  if (node.type === 'TSImportEqualsDeclaration') {
    const { moduleReference } = node;
    if (moduleReference.type !== 'TSExternalModuleReference') {
      const group = node.importKind === 'type' ? 'type' : 'object';
      return { node, specifier: '', label: sourceCode.getText(moduleReference), group, position: 0 };
    }

    const specifier = moduleReference.expression.value;
    const group = node.importKind === 'type' ? 'type' : getImportGroup(specifier, physicalFilename);
    return group && { node, specifier, label: specifier, group, position: 0 };
  }

  return undefined;
};

const isMovable = (node: ESTree.Node): boolean => {
  if (node.type === 'ImportDeclaration') return node.specifiers.length > 0;
  return node.type === 'TSImportEqualsDeclaration' && node.moduleReference.type === 'TSExternalModuleReference';
};

const describe = ({ node }: ImportEntry): string => node.importKind === 'type' ? 'type import' : 'import';

const isSameImport = (a: ImportEntry, b: ImportEntry): boolean => {
  return a.label === b.label && describe(a) === describe(b);
};

/**
 * Give each import its position in the sorted list.
 * Imports of the same module share a position, so their order is not checked.
 */
const assignPositions = (entries: ImportEntry[]): void => {
  const getKey = (entry: ImportEntry) => `${entry.specifier}|${entry.node.importKind}`;
  const sorted = entries.toSorted((a, b) => {
    return GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || compareSpecifiers(a.specifier, b.specifier);
  });
  const positions = new Map(sorted.map((entry, index) => [getKey(entry), index]));
  for (const entry of entries) entry.position = positions.get(getKey(entry)) ?? 0;
};

const findMoves = (entries: ImportEntry[], direction: Direction): Move[] => {
  const isPast = (a: ImportEntry, b: ImportEntry) => {
    return direction === 'before' ? a.position > b.position : a.position < b.position;
  };

  const moves: Move[] = [];
  const list = direction === 'before' ? entries : entries.toReversed();
  let furthest = list[0];
  for (const entry of list) {
    if (!furthest || isPast(entry, furthest)) furthest = entry;
    if (!isPast(furthest, entry)) continue;

    const target = list.find((candidate) => isPast(candidate, entry));
    if (target) moves.push({ entry, target });
  }
  return moves;
};

const canMove = (body: ESTree.Node[], { entry, target }: Move): boolean => {
  const indexes = [body.indexOf(entry.node), body.indexOf(target.node)];
  return body.slice(Math.min(...indexes), Math.max(...indexes) + 1).every((node) => isMovable(node));
};

/**
 * A fix that is shared by all reports would also move the imports whose report is disabled.
 */
const mayBeDisabled = ({ id, sourceCode }: Context): boolean => {
  return sourceCode.getAllComments().some(({ value }) => {
    const match = /^\s*(?:eslint|oxlint)-disable(?:(?:-next)?-line)?(?:\s+(.*))?$/su.exec(value.split(/\s-{2,}\s/u, 1)[0] ?? '');
    return match !== null && (!match[1]?.trim() || match[1].includes(id));
  });
};

const createMoveEdit = (sourceCode: SourceCode, moves: Move[], direction: Direction): Edit | undefined => {
  const { text } = sourceCode;
  const lineBreak = text.includes('\r\n') ? '\r\n' : '\n';

  const removals: Edit[] = [];
  const insertions = new Map<number, ImportEntry[]>();
  const codes = new Map<ImportEntry, string>();
  for (const { entry, target } of moves) {
    const entryRange = getLineRange(sourceCode, entry.node);
    const targetRange = getLineRange(sourceCode, target.node);
    if (!entryRange || !targetRange) continue;

    const code = text.slice(...entryRange);
    codes.set(entry, code.endsWith('\n') ? code : `${code}${lineBreak}`);
    removals.push({ start: entryRange[0], end: entryRange[1], text: '' });

    const position = direction === 'before' ? targetRange[0] : targetRange[1];
    insertions.set(position, [...insertions.get(position) ?? [], entry]);
  }

  const edits = [
    ...[...insertions].map(([position, entries]): Edit => {
      // The last line of a file may have no line break to put an import after.
      const prefix = position > 0 && text[position - 1] !== '\n' ? lineBreak : '';
      const code = entries
        .toSorted((a, b) => a.position - b.position)
        .map((entry) => codes.get(entry))
        .join('');
      return { start: position, end: position, text: `${prefix}${code}` };
    }),
    ...removals,
  ].toSorted((a, b) => a.start - b.start || a.end - b.end);

  const first = edits[0];
  if (!first) return undefined;

  let result = '';
  let cursor = first.start;
  for (const edit of edits) {
    result += `${text.slice(cursor, edit.start)}${edit.text}`;
    cursor = edit.end;
  }
  return { start: first.start, end: cursor, text: result };
};

const checkOrder = (context: Context, body: ESTree.Node[], entries: ImportEntry[]): void => {
  const before = findMoves(entries, 'before');
  if (before.length === 0) return;

  // Report whichever direction needs fewer moves.
  const after = findMoves(entries, 'after');
  const direction = after.length < before.length ? 'after' : 'before';
  const moves = (direction === 'after' ? after : before).filter(({ entry, target }) => !isSameImport(entry, target));

  const movable = moves.filter((move) => canMove(body, move));
  const isShared = movable.length > 1 && !mayBeDisabled(context);
  const sharedEdit = isShared ? createMoveEdit(context.sourceCode, movable, direction) : undefined;

  for (const move of moves) {
    const edit = movable.includes(move)
      ? sharedEdit ?? createMoveEdit(context.sourceCode, [move], direction)
      : undefined;
    context.report({
      node: move.entry.node,
      messageId: 'order',
      data: {
        secondImport: `\`${move.entry.label}\` ${describe(move.entry)}`,
        order: direction,
        firstImport: `${describe(move.target)} of \`${move.target.label}\``,
      },
      fix: (fixer) => edit ? fixer.replaceTextRange([edit.start, edit.end], edit.text) : null,
    });
  }
};

const checkEmptyLines = (context: Context, entries: ImportEntry[]): void => {
  const { sourceCode } = context;
  for (const [index, current] of entries.entries()) {
    const previous = entries[index - 1];
    if (!previous) continue;

    const startLine = previous.node.loc.end.line;
    const endLine = current.node.loc.start.line - 1;
    const hasEmptyLine = endLine > startLine
      && sourceCode.lines.slice(startLine, endLine).some((line) => line.trim() === '');

    if (previous.group !== current.group && !hasEmptyLine) {
      context.report({
        node: previous.node,
        messageId: 'oneLineBetweenGroups',
        fix: (fixer) => {
          const end = getStatementEnd(sourceCode, previous.node);
          return fixer.insertTextAfterRange([previous.node.range[0], end], '\n');
        },
      });
    }

    if (previous.group === current.group && hasEmptyLine) {
      context.report({
        node: previous.node,
        messageId: 'noLineWithinGroup',
        fix: (fixer) => {
          const start = getLineRange(sourceCode, previous.node)?.[1];
          const end = getLineRange(sourceCode, current.node)?.[0];
          if (start === undefined || end === undefined || sourceCode.text.slice(start, end).trim() !== '') return null;
          return fixer.removeRange([start, end]);
        },
      });
    }
  }
};

export const order = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Enforce a convention in module import order',
    },
    messages: {
      noLineWithinGroup: 'There should be no empty line within import group',
      oneLineBetweenGroups: 'There should be at least one empty line between import groups',
      order: '{{secondImport}} should occur {{order}} {{firstImport}}',
    },
    fixable: 'code',
  },
  createOnce: (context) => {
    const check = (body: ESTree.Node[]): void => {
      const entries = body
        .map((node) => toEntry(context, node))
        .filter((entry) => entry !== undefined);
      if (entries.length < 2) return;

      checkEmptyLines(context, entries);
      assignPositions(entries);
      checkOrder(context, body, entries);
    };

    return {
      Program: (node) => {
        check(node.body);
      },
      TSModuleBlock: (node) => {
        check(node.body);
      },
    };
  },
});
