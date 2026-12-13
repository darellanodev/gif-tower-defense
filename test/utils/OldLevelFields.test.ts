import { describe, expect } from 'vitest'
import { splitOldLevelFields } from '../../src/utils/OldLevelFields'

const MAP = '0000000000000000,x00000000000000y@1,3,50,450,150'
const tuple = (title: string, author = 'ocliboy') =>
  `(12,${title},${author},'${MAP}',1297020179,'127.0.0.1',0,288,3),`

describe('splitOldLevelFields', () => {
  test('a level is split into its nine fields', () => {
    expect(splitOldLevelFields(tuple("'question'", "'ocliboy'"))).toStrictEqual(
      [
        '12',
        'question',
        'ocliboy',
        MAP,
        '1297020179',
        '127.0.0.1',
        '0',
        '288',
        '3',
      ],
    )
  })

  test('a comma inside the title does not split the title', () => {
    const fields = splitOldLevelFields(tuple("'Up, Down, Up, Dwn'", "'Jam'"))

    expect(fields?.slice(1, 3)).toStrictEqual(['Up, Down, Up, Dwn', 'Jam'])
    expect(fields?.[3]).toBe(MAP)
  })

  test('a comma inside the author does not split the author', () => {
    const fields = splitOldLevelFields(tuple("'UYU'", "'M,K'"))

    expect(fields?.slice(1, 3)).toStrictEqual(['UYU', 'M,K'])
  })

  test('an escaped apostrophe is part of the title', () => {
    const fields = splitOldLevelFields(tuple("'It\\'s Alive!!'"))

    expect(fields?.[1]).toBe("It's Alive!!")
    expect(fields?.[3]).toBe(MAP)
  })

  test('a doubled apostrophe is part of the title', () => {
    const fields = splitOldLevelFields(tuple("'It''s Alive!!'"))

    expect(fields?.[1]).toBe("It's Alive!!")
  })

  test('an escaped backslash is one backslash', () => {
    const fields = splitOldLevelFields(tuple("'a\\\\b'"))

    expect(fields?.[1]).toBe('a\\b')
  })

  test('an at symbol inside the title does not touch the map', () => {
    const fields = splitOldLevelFields(tuple("'@*!  oops bad word'"))

    expect(fields?.[1]).toBe('@*!  oops bad word')
    expect(fields?.[3]).toBe(MAP)
  })

  test.each([[','], [';'], [',\r'], [';\r\n'], ['']])(
    'the ending %j of the line is ignored',
    (ending) => {
      const line = tuple("'question'").replace(/,$/, '') + ending

      expect(splitOldLevelFields(line)).toHaveLength(9)
    },
  )

  test('a line with an unclosed quote is not valid', () => {
    expect(splitOldLevelFields(tuple("'question"))).toBeNull()
  })

  test('a line with less than nine fields is not valid', () => {
    expect(splitOldLevelFields("(12,'question','ocliboy'),")).toBeNull()
  })

  test('a line that is not a tuple is not valid', () => {
    expect(splitOldLevelFields('INSERT INTO gtd_levels')).toBeNull()
  })
})
