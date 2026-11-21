import { describe, expect } from 'vitest'
import { DIRECTION } from '../../src/constants/direction'
import { createPathFromMap } from '../../src/levels/path/PathFromMap'
import { AllLevels } from '../../src/levels/levelsData/AllLevels'
import { MapDataType } from '../../src/types/mapDataType'
import { getPathFromMap } from '../helpers/levelMap'

const emptyRow = '0000000000000000'

const getMap = (corridor: string): MapDataType => ({
  id: 9500,
  title: 'path from map',
  author: 'test',
  comments: '',
  rowsMap: [emptyRow, corridor, ...Array(8).fill(emptyRow)],
  money: 150,
  startDirection: DIRECTION.LEFT,
  endDirection: DIRECTION.LEFT,
})

describe('createPathFromMap', () => {
  test('a map without the start tile has no path', () => {
    expect(createPathFromMap(getMap('y11111111111111s'))).toBeNull()
  })

  test('a map without the end tile has no path', () => {
    expect(createPathFromMap(getMap('1111111111111x11'))).toBeNull()
  })

  test('a map with the start and the end tiles has a path', () => {
    const path = createPathFromMap(getMap('y11111111111111x'))

    expect(path).not.toBeNull()
  })

  test('the path reaches the end of a straight corridor', () => {
    const path = createPathFromMap(getMap('y11111111111111x'))
    path?.makeOrders()

    expect(path?.endReached).toBeTruthy()
  })

  test('the path does not reach the end when there is a hole', () => {
    const path = createPathFromMap(getMap('y11111101111111x'))
    path?.makeOrders()

    expect(path?.endReached).toBeFalsy()
  })

  test('the special tiles are walkable and they work: ice, jumper and teleports', () => {
    // Columns: 0123456789012345. Ice in 13, jumper in 10 over the hole of 9, teleport in 6 to the teleport out in 3
    const path = createPathFromMap(getMap('y11q00p110511s1x'))
    path?.makeOrders()

    expect(path?.endReached).toBeTruthy()
    expect(path?.jumps.some((jump) => jump !== null)).toBeTruthy()
    expect(path?.teleports.some((teleport) => teleport !== null)).toBeTruthy()
    expect(path?.speedFactors.some((factor) => factor > 1)).toBeTruthy()
  })
})

describe('the same path than the one made with the creators of the tiles', () => {
  test('there are levels to compare', () => {
    expect(AllLevels.data.length).toBeGreaterThan(300)
  })

  test.each(AllLevels.data.map((level) => [level.id, level.title, level]))(
    'level %i (%s): orders, speed factors, jumps and teleports are the same',
    (_id, _title, level) => {
      const map = level as MapDataType
      const withCreators = getPathFromMap(map)
      withCreators.makeOrders()
      const withoutImages = createPathFromMap(map)
      withoutImages?.makeOrders()

      expect({
        orders: withoutImages?.orders,
        speedFactors: withoutImages?.speedFactors,
        jumps: withoutImages?.jumps,
        teleports: withoutImages?.teleports,
        endReached: withoutImages?.endReached,
      }).toStrictEqual({
        orders: withCreators.orders,
        speedFactors: withCreators.speedFactors,
        jumps: withCreators.jumps,
        teleports: withCreators.teleports,
        endReached: withCreators.endReached,
      })
    },
  )
})
