const FIELDS_PER_LEVEL = 9

// Splits a legacy level, a tuple of an SQL insert, into its nine fields, without the quotes:
// (id, 'title', 'author', 'map', date, 'ip', visible, playedTimes, votes),
// The texts can have commas, at symbols and escaped (\' or '') apostrophes. It returns null when the line is
// not a tuple of nine fields.
export const splitOldLevelFields = (line: string): string[] | null => {
  const tuple = line.trim().replace(/[,;]$/, '')
  if (!tuple.startsWith('(') || !tuple.endsWith(')')) {
    return null
  }

  const body = tuple.slice(1, -1)
  const fields: string[] = []
  let current = ''
  let insideQuotes = false

  for (let i = 0; i < body.length; i++) {
    const char = body[i]

    if (!insideQuotes) {
      if (char === "'") {
        insideQuotes = true
      } else if (char === ',') {
        fields.push(current)
        current = ''
      } else {
        current += char
      }
      continue
    }

    if (char === '\\') {
      i++
      if (i === body.length) {
        return null
      }
      current += body[i]
    } else if (char === "'" && body[i + 1] === "'") {
      current += "'"
      i++
    } else if (char === "'") {
      insideQuotes = false
    } else {
      current += char
    }
  }

  if (insideQuotes) {
    return null
  }

  fields.push(current)
  return fields.length === FIELDS_PER_LEVEL ? fields : null
}
