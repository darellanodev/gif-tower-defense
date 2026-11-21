import { describe, expect } from 'vitest'
import { DIRECTION } from '../../src/constants/direction'
import {
  getInwardDirections,
  getOutwardDirections,
} from '../../src/editor/EdgeDirections'

const { LEFT, RIGHT, UP, DOWN } = DIRECTION

describe('getInwardDirections', () => {
  test.each([
    ['left edge', 0, 4, [RIGHT]],
    ['right edge', 15, 4, [LEFT]],
    ['top edge', 7, 0, [DOWN]],
    ['bottom edge', 7, 9, [UP]],
  ])(
    'on the %s the enemies enter in one direction',
    (_name, column, row, expected) => {
      expect(getInwardDirections(column, row)).toStrictEqual(expected)
    },
  )

  test.each([
    ['top left', 0, 0, [RIGHT, DOWN]],
    ['top right', 15, 0, [LEFT, DOWN]],
    ['bottom left', 0, 9, [RIGHT, UP]],
    ['bottom right', 15, 9, [LEFT, UP]],
  ])(
    'in the %s corner there are two directions',
    (_name, column, row, expected) => {
      expect(getInwardDirections(column, row)).toStrictEqual(expected)
    },
  )

  test('in a tile that is not on an edge there is no direction', () => {
    expect(getInwardDirections(5, 5)).toStrictEqual([])
  })

  test('the number of rows can be changed', () => {
    expect(getInwardDirections(3, 12, 13)).toStrictEqual([UP])
  })
})

describe('getOutwardDirections', () => {
  test.each([
    ['left edge', 0, 4, [LEFT]],
    ['right edge', 15, 4, [RIGHT]],
    ['top edge', 7, 0, [UP]],
    ['bottom edge', 7, 9, [DOWN]],
  ])(
    'on the %s the enemies leave in one direction',
    (_name, column, row, expected) => {
      expect(getOutwardDirections(column, row)).toStrictEqual(expected)
    },
  )

  test('in a corner there are two directions', () => {
    expect(getOutwardDirections(0, 0)).toStrictEqual([LEFT, UP])
  })

  test('in a tile that is not on an edge there is no direction', () => {
    expect(getOutwardDirections(5, 5)).toStrictEqual([])
  })

  test('the outward direction is the opposite of the inward one on a normal edge', () => {
    const inward = getInwardDirections(0, 4)[0]
    const outward = getOutwardDirections(0, 4)[0]

    expect(inward).toBe(RIGHT)
    expect(outward).toBe(LEFT)
  })
})
