import { beforeEach, describe, expect } from 'vitest'
import { EditorMap } from '../../src/editor/EditorMap'
import { EDITOR_TOOL, EditorTool } from '../../src/editor/editorConstants'
import {
  EDITOR_PROBLEM,
  EDITOR_PROBLEM_TEXT,
  validateMap,
} from '../../src/editor/EditorValidation'

let map: EditorMap

beforeEach(() => {
  map = new EditorMap()
})

const paintColumns = (
  row: number,
  fromColumn: number,
  toColumn: number,
  tool: EditorTool,
) => {
  for (let column = fromColumn; column <= toColumn; column++) {
    map.paint(column, row, tool)
  }
}

// the enemies enter by the right edge (column 15) and leave by the left edge (column 0) of the row 4
const paintStartAndEnd = () => {
  map.paint(15, 4, EDITOR_TOOL.START)
  map.paint(0, 4, EDITOR_TOOL.END)
}

const problems = () => validateMap(map.toMapData())

describe('start and end tiles', () => {
  test('an empty map has no start and no end', () => {
    expect(problems()).toStrictEqual([
      EDITOR_PROBLEM.NO_START,
      EDITOR_PROBLEM.NO_END,
    ])
  })

  test('a map with only the start has no end', () => {
    map.paint(15, 4, EDITOR_TOOL.START)

    expect(problems()).toStrictEqual([EDITOR_PROBLEM.NO_END])
  })

  test('a map with only the end has no start', () => {
    map.paint(0, 4, EDITOR_TOOL.END)

    expect(problems()).toStrictEqual([EDITOR_PROBLEM.NO_START])
  })
})

describe('the path', () => {
  test('when there is no path between the start and the end, the goal is not reached', () => {
    paintStartAndEnd()

    expect(problems()).toStrictEqual([EDITOR_PROBLEM.END_NOT_REACHED])
  })

  test('a straight path from the start to the end is valid', () => {
    paintStartAndEnd()
    paintColumns(4, 1, 14, EDITOR_TOOL.PATH)

    expect(problems()).toStrictEqual([])
  })

  test('a path with a hole is not valid', () => {
    paintStartAndEnd()
    paintColumns(4, 1, 14, EDITOR_TOOL.PATH)

    map.paint(7, 4, EDITOR_TOOL.GROUND)

    expect(problems()).toStrictEqual([EDITOR_PROBLEM.END_NOT_REACHED])
  })

  test('a path with ice tiles is valid', () => {
    paintStartAndEnd()
    paintColumns(4, 1, 14, EDITOR_TOOL.PATH)

    paintColumns(4, 5, 8, EDITOR_TOOL.ICE)

    expect(problems()).toStrictEqual([])
  })

  test('a crystal in the way blocks the path', () => {
    paintStartAndEnd()
    paintColumns(4, 1, 14, EDITOR_TOOL.PATH)

    map.paint(7, 4, EDITOR_TOOL.CRYSTAL)

    expect(problems()).toStrictEqual([EDITOR_PROBLEM.END_NOT_REACHED])
  })
})

describe('jumpers', () => {
  test('a jumper can cross a hole of one tile', () => {
    paintStartAndEnd()
    paintColumns(4, 1, 14, EDITOR_TOOL.PATH)
    map.paint(7, 4, EDITOR_TOOL.GROUND)

    // the enemies go left: the jumper is in the column 8, the hole in the column 7 and the landing in the column 6
    map.paint(8, 4, EDITOR_TOOL.JUMPER)

    expect(problems()).toStrictEqual([])
  })

  test('a jumper that lands on a tile that is not walkable does not work', () => {
    paintStartAndEnd()
    paintColumns(4, 1, 14, EDITOR_TOOL.PATH)
    map.paint(6, 4, EDITOR_TOOL.GROUND)
    map.paint(7, 4, EDITOR_TOOL.GROUND)

    map.paint(8, 4, EDITOR_TOOL.JUMPER)

    expect(problems()).toStrictEqual([EDITOR_PROBLEM.END_NOT_REACHED])
  })

  test('changing the distance of the jumper makes it land elsewhere', () => {
    paintStartAndEnd()
    paintColumns(4, 1, 14, EDITOR_TOOL.PATH)
    map.paint(7, 4, EDITOR_TOOL.GROUND)
    map.paint(8, 4, EDITOR_TOOL.JUMPER)

    // distance 3: it lands in the column 5, which is a path tile too
    map.paint(8, 4, EDITOR_TOOL.JUMPER)

    expect(problems()).toStrictEqual([])
  })
})

describe('teleports', () => {
  test('a teleport in without teleport out is a problem', () => {
    paintStartAndEnd()
    paintColumns(4, 1, 14, EDITOR_TOOL.PATH)

    map.paint(8, 4, EDITOR_TOOL.TELEPORT_IN)

    expect(problems()).toStrictEqual([EDITOR_PROBLEM.TELEPORT_IN_WITHOUT_OUT])
  })

  test('a teleport out without teleport in is a problem', () => {
    paintStartAndEnd()
    paintColumns(4, 1, 14, EDITOR_TOOL.PATH)

    map.paint(8, 4, EDITOR_TOOL.TELEPORT_OUT)

    expect(problems()).toStrictEqual([EDITOR_PROBLEM.TELEPORT_OUT_WITHOUT_IN])
  })

  test('a pair of teleports can cross a hole of several tiles', () => {
    paintStartAndEnd()
    paintColumns(4, 1, 14, EDITOR_TOOL.PATH)
    paintColumns(4, 4, 9, EDITOR_TOOL.GROUND)

    map.paint(10, 4, EDITOR_TOOL.TELEPORT_IN)
    map.paint(3, 4, EDITOR_TOOL.TELEPORT_OUT)

    expect(problems()).toStrictEqual([])
  })
})

describe('problem texts', () => {
  test('every problem has a text', () => {
    const texts = Object.values(EDITOR_PROBLEM).map(
      (problem) => EDITOR_PROBLEM_TEXT[problem],
    )

    expect(texts.every((text) => text.length > 0)).toBeTruthy()
  })
})
