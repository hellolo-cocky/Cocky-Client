const INDENT = '    '

/** from~to를 text로 바꾸고, 그다음 선택 영역을 selectionStart~selectionEnd로 옮긴다. */
export type CodeEdit = { from: number; to: number; text: string; selectionStart: number; selectionEnd: number }

function lineStartOf(value: string, index: number) {
  return value.lastIndexOf('\n', index - 1) + 1
}

/** 선택한 줄 전체의 범위. 마지막 줄의 맨 앞까지만 선택했으면 그 줄은 빼고 본다. */
function selectedLines(value: string, start: number, end: number) {
  const lastIndex = end > start && value[end - 1] === '\n' ? end - 1 : end
  const lineEnd = value.indexOf('\n', lastIndex)
  return { from: lineStartOf(value, start), to: lineEnd === -1 ? value.length : lineEnd }
}

export function indentCode(value: string, start: number, end: number): CodeEdit {
  if (!value.slice(start, end).includes('\n')) {
    const caret = start + INDENT.length
    return { from: start, to: end, text: INDENT, selectionStart: caret, selectionEnd: caret }
  }
  const { from, to } = selectedLines(value, start, end)
  const text = value
    .slice(from, to)
    .split('\n')
    .map((line) => (line ? INDENT + line : line))
    .join('\n')
  return { from, to, text, selectionStart: from, selectionEnd: from + text.length }
}

/** 내어쓸 공백이 없으면 null */
export function outdentCode(value: string, start: number, end: number): CodeEdit | null {
  const { from, to } = selectedLines(value, start, end)
  const lines = value.slice(from, to).split('\n')
  const outdented = lines.map((line) => line.replace(/^(\t| {1,4})/, ''))
  const text = outdented.join('\n')
  if (text === value.slice(from, to)) return null

  const removedInFirstLine = lines[0].length - outdented[0].length
  const selectionStart = Math.max(from, start - removedInFirstLine)
  const selectionEnd = start === end ? selectionStart : from + text.length
  return { from, to, text, selectionStart, selectionEnd }
}

export function breakLine(value: string, start: number, end: number): CodeEdit {
  const before = value.slice(lineStartOf(value, start), start)
  const indent = before.match(/^[ \t]*/)?.[0] ?? ''
  const text = `\n${indent}${/[:{]\s*$/.test(before) ? INDENT : ''}`
  const caret = start + text.length
  return { from: start, to: end, text, selectionStart: caret, selectionEnd: caret }
}
