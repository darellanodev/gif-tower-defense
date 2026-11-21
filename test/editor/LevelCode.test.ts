import { describe, expect } from 'vitest'
import { DIRECTION } from '../../src/constants/direction'
import { formatLevelAsCode } from '../../src/editor/LevelCode'
import { AllLevels } from '../../src/levels/levelsData/AllLevels'
import { MapDataType } from '../../src/types/mapDataType'

const rowsMap = [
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
]

const level: MapDataType = {
  id: 7,
  title: 'my level',
  author: 'me',
  comments: 'a comment',
  rowsMap,
  money: 200,
  startDirection: DIRECTION.RIGHT,
  endDirection: DIRECTION.DOWN,
}

// the code is a JavaScript object, so it can be evaluated like the code of AllLevels.ts
const evaluate = (code: string): MapDataType =>
  new Function('DIRECTION', `return ${code.trim().replace(/,$/, '')}`)(
    DIRECTION,
  )

describe('formatLevelAsCode', () => {
  test('the code has the format of the entries of AllLevels.ts', () => {
    const expected = [
      '    {',
      '      id: 7,',
      "      title: 'my level',",
      "      author: 'me',",
      "      comments: 'a comment',",
      '      rowsMap: [',
      ...rowsMap.map((row) => `        '${row}',`),
      '      ],',
      '      money: 200,',
      '      startDirection: DIRECTION.RIGHT,',
      '      endDirection: DIRECTION.DOWN,',
      '    },',
      '',
    ].join('\n')

    expect(formatLevelAsCode(level)).toBe(expected)
  })

  test('the code can be evaluated and it gives the same level', () => {
    expect(evaluate(formatLevelAsCode(level))).toStrictEqual(level)
  })

  test('the quotes of the texts are escaped', () => {
    const quoted = { ...level, title: "it's mine", comments: "don't" }

    expect(evaluate(formatLevelAsCode(quoted))).toStrictEqual(quoted)
  })

  test('the backslashes of the texts are escaped', () => {
    const slashed = { ...level, title: 'a\\b' }

    expect(evaluate(formatLevelAsCode(slashed))).toStrictEqual(slashed)
  })

  test.each([
    ['LEFT', DIRECTION.LEFT],
    ['RIGHT', DIRECTION.RIGHT],
    ['UP', DIRECTION.UP],
    ['DOWN', DIRECTION.DOWN],
  ])('the direction %s has its name', (name, direction) => {
    const code = formatLevelAsCode({ ...level, startDirection: direction })

    expect(code).toContain(`startDirection: DIRECTION.${name},`)
  })

  test('an unknown direction is an error', () => {
    expect(() => formatLevelAsCode({ ...level, startDirection: 9 })).toThrow()
  })

  test('the code of every level of the game can be evaluated and it gives the same level', () => {
    const everyLevelIsEqual = AllLevels.data.every((current) => {
      const evaluated = evaluate(formatLevelAsCode(current))
      return JSON.stringify(evaluated) === JSON.stringify(current)
    })

    expect(everyLevelIsEqual).toBeTruthy()
  })
})
