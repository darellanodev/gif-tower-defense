// The legacy database stored some texts as UTF-8 bytes read as Windows-1252 characters ("DÃ©jÃ  vu" instead
// of "Déjà vu"). Windows-1252 differs from ISO-8859-1 only in the symbols that sit in the 0x80-0x9F range.
const WINDOWS_1252_BYTES: Record<number, number> = {
  0x20ac: 0x80,
  0x201a: 0x82,
  0x0192: 0x83,
  0x201e: 0x84,
  0x2026: 0x85,
  0x2020: 0x86,
  0x2021: 0x87,
  0x02c6: 0x88,
  0x2030: 0x89,
  0x0160: 0x8a,
  0x2039: 0x8b,
  0x0152: 0x8c,
  0x017d: 0x8e,
  0x2018: 0x91,
  0x2019: 0x92,
  0x201c: 0x93,
  0x201d: 0x94,
  0x2022: 0x95,
  0x2013: 0x96,
  0x2014: 0x97,
  0x02dc: 0x98,
  0x2122: 0x99,
  0x0161: 0x9a,
  0x203a: 0x9b,
  0x0153: 0x9c,
  0x017e: 0x9e,
  0x0178: 0x9f,
}

const toWindows1252Byte = (codePoint: number): number | null => {
  if (codePoint <= 0xff) {
    return codePoint
  }
  return WINDOWS_1252_BYTES[codePoint] ?? null
}

// Returns the text as it was written, or the same text when it is not a broken UTF-8 text
export const repairMojibake = (text: string): string => {
  if (!/[^\x00-\x7f]/.test(text)) {
    return text
  }

  const bytes: number[] = []
  for (const char of text) {
    const byte = toWindows1252Byte(char.codePointAt(0) as number)
    if (byte === null) {
      return text
    }
    bytes.push(byte)
  }

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(
      Uint8Array.from(bytes),
    )
  } catch {
    return text
  }
}

// The texts of the legacy levels (title, author) had the backslashes of several escaping layers
export const cleanLegacyText = (text: string): string =>
  repairMojibake(text).replace(/\\/g, '').trim()
