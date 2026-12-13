import { describe, expect } from 'vitest'
import { AllLevels } from '../../src/levels/levelsData/AllLevels'
import { OldLevelConverter } from '../../src/utils/OldLevelConverter'

const NEW_ID = 99999
const emptyRow = '0000000000000000'

// legacy format: the enemies start in 'y' (it becomes 'x') and finish in 'x' (it becomes 'y')
const levelWith = (rows: string[], id = NEW_ID, data = '2,2,0,50,150') =>
  `(${id},'a level','test','${rows.join(',')}@${data}',1297020181,'127.0.0.1',0,10,3),`

const reachableRows = [emptyRow, 'y11111111111111x', ...Array(8).fill(emptyRow)]
// a hole in the path (a ground tile) between the gateway and the goal
const brokenRows = [emptyRow, 'y11111101111111x', ...Array(8).fill(emptyRow)]

describe('OldLevelConverter reachesEnd', () => {
  test('a level where the enemies arrive at the goal reaches the end', () => {
    expect(
      new OldLevelConverter(levelWith(reachableRows)).reachesEnd(),
    ).toBeTruthy()
  })

  test('a level with a hole in the path does not reach the end', () => {
    expect(
      new OldLevelConverter(levelWith(brokenRows)).reachesEnd(),
    ).toBeFalsy()
  })

  test('a level without path tiles does not reach the end', () => {
    const rows = [emptyRow, 'y00000000000000x', ...Array(8).fill(emptyRow)]

    expect(new OldLevelConverter(levelWith(rows)).reachesEnd()).toBeFalsy()
  })

  test('a level with an invalid map does not reach the end and does not throw', () => {
    const rows = [emptyRow, '111111111111111x', ...Array(8).fill(emptyRow)]

    expect(new OldLevelConverter(levelWith(rows)).reachesEnd()).toBeFalsy()
  })
})

describe('OldLevelConverter shouldSkipLevel', () => {
  test('a new valid level that reaches the end is not skipped', () => {
    const converter = new OldLevelConverter(levelWith(reachableRows))

    expect(converter.shouldSkipLevel(0, 0)).toBeFalsy()
  })

  test('a new valid level where the end is not reached is skipped', () => {
    const converter = new OldLevelConverter(levelWith(brokenRows))

    expect(converter.shouldSkipLevel(0, 0)).toBeTruthy()
  })

  test('a level that is already in the game is skipped', () => {
    const existingId = AllLevels.data[0].id
    const converter = new OldLevelConverter(
      levelWith(reachableRows, existingId),
    )

    expect(converter.shouldSkipLevel(0, 0)).toBeTruthy()
  })

  test('a level is skipped when the limit has been reached', () => {
    const converter = new OldLevelConverter(levelWith(reachableRows))

    expect(converter.shouldSkipLevel(5, 5)).toBeTruthy()
    expect(converter.shouldSkipLevel(5, 4)).toBeFalsy()
  })

  test('a level with the same map and directions of a known map is skipped', () => {
    const converter = new OldLevelConverter(levelWith(reachableRows))
    const knownMaps = new Set([converter.mapKey])

    expect(converter.shouldSkipLevel(0, 0, knownMaps)).toBeTruthy()
  })

  test('a level with the same map but other directions is not a duplicate', () => {
    const converter = new OldLevelConverter(levelWith(reachableRows))
    const other = new OldLevelConverter(
      levelWith(reachableRows, NEW_ID + 1, '1,2,0,50,150'),
    )

    expect(other.mapKey).not.toBe(converter.mapKey)
  })

  test('the title, the author and the id do not make a level different', () => {
    const converter = new OldLevelConverter(levelWith(reachableRows))
    const other = new OldLevelConverter(
      levelWith(reachableRows, NEW_ID + 1).replace('a level', 'other title'),
    )

    expect(other.mapKey).toBe(converter.mapKey)
  })
})

describe('OldLevelConverter getMapKey', () => {
  test('a level of the game has the same key than its legacy level', () => {
    const converter = new OldLevelConverter(
      `(27,'La escalera','unknown321','y222222222111111,1100200222100001,2110020022100001,2011002002100021,2001100202100201,220011002210201x,2020011002120110,2202001102101102,2220200112121022,2222222211111222@2,4,0,0,150',1297927251,'83.56.250.126',0,67,1),`,
    )
    const level = AllLevels.data.find((current) => current.id === 27)!

    expect(OldLevelConverter.getMapKey(level)).toBe(converter.mapKey)
  })
})
