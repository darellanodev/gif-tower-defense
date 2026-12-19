import * as fs from 'fs'
import { describe, expect } from 'vitest'
import { DIRECTION } from '../../src/constants/direction'
import { AllLevels } from '../../src/levels/levelsData/AllLevels'
import { MapDataType } from '../../src/types/mapDataType'
import { formatAllLevelsFile } from '../../src/utils/AllLevelsFile'

const level: MapDataType = {
  id: 7,
  title: "it's",
  author: 'me',
  comments: '',
  rowsMap: [
    '0000000000000000',
    'x111111111111110',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0y00000000000000',
  ],
  money: 150,
  startDirection: DIRECTION.RIGHT,
  endDirection: DIRECTION.DOWN,
}

describe('formatAllLevelsFile', () => {
  test('the file has the header, one entry per level and the footer, with CRLF line endings', () => {
    const result = formatAllLevelsFile([level])

    expect(
      result.startsWith(
        "import { MapDataType } from '../../types/mapDataType'\r\n",
      ),
    ).toBeTruthy()
    expect(result).toContain("      title: 'it\\'s',\r\n")
    expect(result).toContain('      startDirection: DIRECTION.RIGHT,\r\n')
    expect(
      result.endsWith('    },\r\n  ]\r\n}\r\n// cSpell:enable\r\n'),
    ).toBeTruthy()
    expect(result.replace(/\r\n/g, '')).not.toContain('\n')
  })

  test('the entries keep the order they are given', () => {
    const result = formatAllLevelsFile([level, { ...level, id: 3 }])

    expect(result.indexOf('id: 7,')).toBeLessThan(result.indexOf('id: 3,'))
  })

  test('the file of the levels of the game is exactly what the sort levels utility writes (ignoring the line endings)', () => {
    const file = fs.readFileSync('./src/levels/levelsData/AllLevels.ts', 'utf8')

    // the line endings of a checkout depend on the git configuration of each
    // machine (CRLF on Windows, LF in GitHub Actions): only the content matters
    const withLf = (text: string) => text.replace(/\r\n/g, '\n')

    expect(withLf(formatAllLevelsFile(AllLevels.data))).toBe(withLf(file))
  })
})
