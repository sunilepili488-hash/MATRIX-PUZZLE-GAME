import { randomColorId } from "./colors";

export function randomSequence(length) {
  return Array.from({ length }, () => randomColorId());
}

/** Random, uneven distribution of bubbles across columns (empty columns allowed). */
export function randomColumns(total, columnCount) {
  const columns = Array.from({ length: columnCount }, () => []);
  if (columnCount <= 0) return columns;
  for (let i = 0; i < total; i += 1) {
    const idx = Math.floor(Math.random() * columnCount);
    columns[idx].push(randomColorId());
  }
  return columns;
}

export function randomColumn(length) {
  return randomSequence(length);
}

export function countAllocated(columns) {
  return columns.reduce((sum, c) => sum + c.length, 0);
}

export function uid() {
  return Math.random().toString(36).slice(2, 9);
}

/**
 * PLUS: move exactly one bubble into `index` from the tallest other column.
 * Equal tallest columns are broken at random. Returns null when no bubble can
 * be moved (the only other columns are empty), so the total always survives.
 */
export function transferInto(columns, index) {
  const next = columns.map((c) => [...c]);
  let src = -1;
  for (let i = 0; i < next.length; i += 1) {
    if (i === index || next[i].length === 0) continue;
    if (src === -1) src = i;
    else if (next[i].length > next[src].length) src = i;
    else if (next[i].length === next[src].length && Math.random() < 0.5) src = i;
  }
  if (src === -1) return null;

  const bubble = next[src].pop();
  next[index].push(bubble);
  return { columns: next, id: bubble.id, from: src };
}

/**
 * MINUS: take one bubble out of `index` and give it to the least populated
 * other column. Equal smallest columns are broken at random.
 */
export function transferOut(columns, index) {
  if (!columns[index] || columns[index].length === 0) return null;
  const next = columns.map((c) => [...c]);

  let dst = -1;
  for (let i = 0; i < next.length; i += 1) {
    if (i === index) continue;
    if (dst === -1) dst = i;
    else if (next[i].length < next[dst].length) dst = i;
    else if (next[i].length === next[dst].length && Math.random() < 0.5) dst = i;
  }
  if (dst === -1) return null;

  const bubble = next[index].pop();
  next[dst].push(bubble);
  return { columns: next, id: bubble.id, from: dst };
}

export function canTransferInto(columns, index) {
  return columns.some((c, i) => i !== index && c.length > 0);
}

export function canTransferOut(columns, index) {
  return columns.length > 1 && (columns[index]?.length ?? 0) > 0;
}
