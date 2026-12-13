import { describe, expect } from 'vitest'
import { DIRECTION } from '../../src/constants/direction'
import { MapDataType } from '../../src/types/mapDataType'
import { OldLevelConverter } from '../../src/utils/OldLevelConverter'

const MAP =
  '0000000000000000,y111111111111110,0000000000000000,0000000000000000,0000000000000000,0000000000000000,0000000000000000,0000000000000000,0000000000000000,0x00000000000000@1,3,50,450,150'

const levelWith = (title: string, author = 'ocliboy') =>
  `(12,${title},${author},'${MAP}',1297020179,'127.0.0.1',0,288,3),`

// the entries of the json can be evaluated like the code of AllLevels.ts
const evaluate = (code: string): MapDataType =>
  new Function('DIRECTION', `return ${code.trim().replace(/,$/, '')}`)(
    DIRECTION,
  )

describe('OldLevelConverter texts', () => {
  test('a title with commas is not split', () => {
    const converter = new OldLevelConverter(
      levelWith("'Up, Down, Up, Dwn'", "'Jam'"),
    )

    expect(converter.title).toBe('Up, Down, Up, Dwn')
    expect(converter.author).toBe('Jam')
    expect(converter.rowsmap).toHaveLength(10)
    expect(converter.money).toBe(150)
  })

  test('an author with a comma is not split', () => {
    const converter = new OldLevelConverter(levelWith("'UYU'", "'M,K'"))

    expect(converter.author).toBe('M,K')
    expect(converter.hasValidMap()).toBeTruthy()
  })

  test('a title with an escaped apostrophe keeps the map', () => {
    const converter = new OldLevelConverter(levelWith("'It\\'s Alive!!'"))

    expect(converter.title).toBe("It's Alive!!")
    expect(converter.hasValidMap()).toBeTruthy()
  })

  test('the json of a title with an apostrophe can be evaluated and it gives the same title', () => {
    const converter = new OldLevelConverter(levelWith("'It\\'s Alive!!'"))

    expect(evaluate(converter.json).title).toBe("It's Alive!!")
  })

  test('the json of a title with a comma can be evaluated and it gives the same title and author', () => {
    const converter = new OldLevelConverter(
      levelWith("'Hello, its me'", "'M,K'"),
    )
    const result = evaluate(converter.json)

    expect(result.title).toBe('Hello, its me')
    expect(result.author).toBe('M,K')
  })

  test('the backslashes of the legacy escaping are removed from the title', () => {
    const converter = new OldLevelConverter(levelWith("'long\\\\\\\\way4'"))

    expect(converter.title).toBe('longway4')
  })

  test('the spaces around the title and the author are removed', () => {
    const converter = new OldLevelConverter(
      levelWith("'Ouch my testicals '", "'zack '"),
    )

    expect(converter.title).toBe('Ouch my testicals')
    expect(converter.author).toBe('zack')
  })

  test('the mojibake of the title is repaired', () => {
    const converter = new OldLevelConverter(
      levelWith("'<< DÃ©jÃ\u00a0 vu >>'", "'ThunderWolf'"),
    )

    expect(converter.title).toBe('<< Déjà vu >>')
  })

  test('a line that can not be read does not throw and is skipped', () => {
    const converter = new OldLevelConverter("(12,'broken title,'x'")

    expect(converter.hasValidMap()).toBeFalsy()
    expect(converter.canBeConverted(['0', '1'])).toBeFalsy()
    expect(converter.shouldSkipLevel(0, 0)).toBeTruthy()
  })

  test('a level without the legacy directions is not valid', () => {
    const line = levelWith("'question'").replace(
      '@1,3,50,450,150',
      '@9,3,50,450,150',
    )

    expect(new OldLevelConverter(line).hasValidMap()).toBeFalsy()
  })

  test('a level without money is not valid', () => {
    const line = levelWith("'question'").replace(
      '@1,3,50,450,150',
      '@1,3,50,450,',
    )

    expect(new OldLevelConverter(line).hasValidMap()).toBeFalsy()
  })
})
