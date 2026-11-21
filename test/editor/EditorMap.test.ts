import { beforeEach, describe, expect } from 'vitest'
import { DIRECTION } from '../../src/constants/direction'
import { EditorMap } from '../../src/editor/EditorMap'
import { EDITOR_TOOL } from '../../src/editor/editorConstants'

const { LEFT, RIGHT, UP, DOWN } = DIRECTION

let map: EditorMap

beforeEach(() => {
  map = new EditorMap()
})

const countSymbol = (symbol: string) =>
  map.rowsMap.join('').split(symbol).length - 1

describe('a new map', () => {
  test('it has 10 rows', () => {
    expect(map.rowsMap).toHaveLength(10)
  })

  test('every row has 16 symbols', () => {
    expect(map.rowsMap.every((row) => row.length === 16)).toBeTruthy()
  })

  test('all the tiles are ground', () => {
    expect(map.rowsMap.join('')).toBe('0'.repeat(160))
  })
})

describe('paint basic tiles', () => {
  test.each([
    [EDITOR_TOOL.PATH, '1'],
    [EDITOR_TOOL.STONE, '2'],
    [EDITOR_TOOL.ICE, 's'],
    [EDITOR_TOOL.CRYSTAL, 'c'],
  ])('the tool %s paints the symbol %s', (tool, symbol) => {
    map.paint(3, 4, tool)

    expect(map.symbolAt(3, 4)).toBe(symbol)
  })

  test('the symbol is in the right row and column', () => {
    map.paint(3, 4, EDITOR_TOOL.PATH)

    expect(map.rowsMap[4][3]).toBe('1')
  })

  test('painting changes only one tile', () => {
    map.paint(3, 4, EDITOR_TOOL.PATH)

    expect(countSymbol('1')).toBe(1)
  })

  test('painting a different tile returns true', () => {
    expect(map.paint(3, 4, EDITOR_TOOL.PATH)).toBeTruthy()
  })

  test('painting the same tile again returns false', () => {
    map.paint(3, 4, EDITOR_TOOL.PATH)

    expect(map.paint(3, 4, EDITOR_TOOL.PATH)).toBeFalsy()
  })

  test('the ground tool erases a tile', () => {
    map.paint(3, 4, EDITOR_TOOL.CRYSTAL)

    map.paint(3, 4, EDITOR_TOOL.GROUND)

    expect(map.symbolAt(3, 4)).toBe('0')
  })

  test.each([
    [-1, 0],
    [16, 0],
    [0, -1],
    [0, 10],
  ])('painting out of the map (%i, %i) does nothing', (column, row) => {
    expect(map.paint(column, row, EDITOR_TOOL.PATH)).toBeFalsy()
    expect(countSymbol('1')).toBe(0)
  })

  test('symbolAt out of the map is null', () => {
    expect(map.symbolAt(16, 0)).toBeNull()
  })
})

describe('the start tile', () => {
  test.each([
    ['left edge', 0, 4, RIGHT],
    ['right edge', 15, 4, LEFT],
    ['top edge', 7, 0, DOWN],
    ['bottom edge', 7, 9, UP],
  ])(
    'on the %s the enemies enter to the inside',
    (_name, column, row, direction) => {
      map.paint(column, row, EDITOR_TOOL.START)

      expect(map.symbolAt(column, row)).toBe('x')
      expect(map.startDirection).toBe(direction)
    },
  )

  test('it can not be placed in a tile that is not on an edge', () => {
    expect(map.paint(5, 5, EDITOR_TOOL.START)).toBeFalsy()
    expect(countSymbol('x')).toBe(0)
  })

  test('there is only one start tile: the previous one becomes ground', () => {
    map.paint(0, 2, EDITOR_TOOL.START)

    map.paint(15, 6, EDITOR_TOOL.START)

    expect(countSymbol('x')).toBe(1)
    expect(map.symbolAt(15, 6)).toBe('x')
    expect(map.symbolAt(0, 2)).toBe('0')
  })

  test('in a corner the direction changes when the tile is painted again', () => {
    map.paint(0, 0, EDITOR_TOOL.START)
    const first = map.startDirection

    expect(map.paint(0, 0, EDITOR_TOOL.START)).toBeTruthy()

    expect([first, map.startDirection]).toStrictEqual([RIGHT, DOWN])
  })

  test('in a corner the directions are cyclic', () => {
    map.paint(0, 0, EDITOR_TOOL.START)
    map.paint(0, 0, EDITOR_TOOL.START)

    map.paint(0, 0, EDITOR_TOOL.START)

    expect(map.startDirection).toBe(RIGHT)
  })

  test('on a normal edge painting the tile again changes nothing', () => {
    map.paint(0, 4, EDITOR_TOOL.START)

    expect(map.paint(0, 4, EDITOR_TOOL.START)).toBeFalsy()
    expect(map.startDirection).toBe(RIGHT)
  })

  test('painting another tile over the start removes the start', () => {
    map.paint(0, 4, EDITOR_TOOL.START)

    map.paint(0, 4, EDITOR_TOOL.STONE)

    expect(countSymbol('x')).toBe(0)
  })

  test('the start replaces the end tile when it is painted over it', () => {
    map.paint(0, 4, EDITOR_TOOL.END)

    map.paint(0, 4, EDITOR_TOOL.START)

    expect(countSymbol('y')).toBe(0)
    expect(map.symbolAt(0, 4)).toBe('x')
  })
})

describe('the end tile', () => {
  test.each([
    ['left edge', 0, 4, LEFT],
    ['right edge', 15, 4, RIGHT],
    ['top edge', 7, 0, UP],
    ['bottom edge', 7, 9, DOWN],
  ])(
    'on the %s the enemies leave to the outside',
    (_name, column, row, direction) => {
      map.paint(column, row, EDITOR_TOOL.END)

      expect(map.symbolAt(column, row)).toBe('y')
      expect(map.endDirection).toBe(direction)
    },
  )

  test('it can not be placed in a tile that is not on an edge', () => {
    expect(map.paint(8, 5, EDITOR_TOOL.END)).toBeFalsy()
  })

  test('there is only one end tile', () => {
    map.paint(0, 2, EDITOR_TOOL.END)

    map.paint(15, 6, EDITOR_TOOL.END)

    expect(countSymbol('y')).toBe(1)
  })

  test('in a corner the direction changes when the tile is painted again', () => {
    map.paint(0, 0, EDITOR_TOOL.END)

    map.paint(0, 0, EDITOR_TOOL.END)

    expect(map.endDirection).toBe(UP)
  })

  test('the start direction and the end direction are independent', () => {
    map.paint(0, 4, EDITOR_TOOL.START)

    map.paint(15, 4, EDITOR_TOOL.END)

    expect([map.startDirection, map.endDirection]).toStrictEqual([RIGHT, RIGHT])
  })
})

describe('the jumpers', () => {
  test('the first jumper has the symbol 5: it jumps two tiles', () => {
    map.paint(3, 3, EDITOR_TOOL.JUMPER)

    expect(map.symbolAt(3, 3)).toBe('5')
  })

  test('painting a jumper again changes the distance: 5, 6, 7 and again 5', () => {
    const symbols: (string | null)[] = []

    for (let i = 0; i < 4; i++) {
      map.paint(3, 3, EDITOR_TOOL.JUMPER)
      symbols.push(map.symbolAt(3, 3))
    }

    expect(symbols).toStrictEqual(['5', '6', '7', '5'])
  })

  test('a jumper painted over another tile starts with the symbol 5', () => {
    map.paint(3, 3, EDITOR_TOOL.PATH)

    map.paint(3, 3, EDITOR_TOOL.JUMPER)

    expect(map.symbolAt(3, 3)).toBe('5')
  })

  test('every jumper changes by its own', () => {
    map.paint(3, 3, EDITOR_TOOL.JUMPER)
    map.paint(3, 3, EDITOR_TOOL.JUMPER)

    map.paint(6, 6, EDITOR_TOOL.JUMPER)

    expect([map.symbolAt(3, 3), map.symbolAt(6, 6)]).toStrictEqual(['6', '5'])
  })
})

describe('the teleports', () => {
  test('there is only one teleport in: the previous one becomes ground', () => {
    map.paint(3, 3, EDITOR_TOOL.TELEPORT_IN)

    map.paint(6, 6, EDITOR_TOOL.TELEPORT_IN)

    expect(countSymbol('p')).toBe(1)
    expect(map.symbolAt(6, 6)).toBe('p')
    expect(map.symbolAt(3, 3)).toBe('0')
  })

  test('there is only one teleport out', () => {
    map.paint(3, 3, EDITOR_TOOL.TELEPORT_OUT)

    map.paint(6, 6, EDITOR_TOOL.TELEPORT_OUT)

    expect(countSymbol('q')).toBe(1)
  })

  test('a teleport in and a teleport out can be on the map at the same time', () => {
    map.paint(3, 3, EDITOR_TOOL.TELEPORT_IN)

    map.paint(6, 6, EDITOR_TOOL.TELEPORT_OUT)

    expect([countSymbol('p'), countSymbol('q')]).toStrictEqual([1, 1])
  })

  test('painting the same teleport tile again changes nothing', () => {
    map.paint(3, 3, EDITOR_TOOL.TELEPORT_IN)

    expect(map.paint(3, 3, EDITOR_TOOL.TELEPORT_IN)).toBeFalsy()
  })
})

describe('clear', () => {
  test('all the tiles become ground', () => {
    map.paint(3, 3, EDITOR_TOOL.PATH)
    map.paint(0, 2, EDITOR_TOOL.START)

    map.clear()

    expect(map.rowsMap.join('')).toBe('0'.repeat(160))
  })

  test('the directions are reset', () => {
    map.paint(0, 0, EDITOR_TOOL.START)
    map.paint(0, 0, EDITOR_TOOL.START)

    map.clear()

    expect(map.startDirection).toBe(RIGHT)
  })
})

describe('toMapData', () => {
  test('it has the rows and the directions of the map', () => {
    map.paint(0, 2, EDITOR_TOOL.START)
    map.paint(15, 6, EDITOR_TOOL.END)

    const data = map.toMapData()

    expect([
      data.rowsMap,
      data.startDirection,
      data.endDirection,
    ]).toStrictEqual([map.rowsMap, RIGHT, RIGHT])
  })

  test('it has default values for the information of the level', () => {
    const data = map.toMapData()

    expect([data.title, data.author, data.money]).toStrictEqual([
      'my level',
      'me',
      150,
    ])
  })

  test('the information of the level can be changed', () => {
    const data = map.toMapData({ id: 5, title: 'maze', money: 300 })

    expect([data.id, data.title, data.money]).toStrictEqual([5, 'maze', 300])
  })

  test('changing the returned rows does not change the map', () => {
    const data = map.toMapData()

    data.rowsMap[0] = '1111111111111111'

    expect(map.symbolAt(0, 0)).toBe('0')
  })
})
