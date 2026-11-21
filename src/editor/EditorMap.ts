import { DIRECTION } from '../constants/direction'
import { MapDataType } from '../types/mapDataType'
import { getInwardDirections, getOutwardDirections } from './EdgeDirections'
import {
  EDITOR_TOOL,
  EditorTool,
  MAP_COLUMNS,
  MAP_ROWS,
} from './editorConstants'

const GROUND = '0'
const START = 'x'
const END = 'y'
const TELEPORT_IN = 'p'
const TELEPORT_OUT = 'q'
const JUMPERS_CYCLE = ['5', '6', '7']

const SYMBOL_BY_TOOL: Partial<Record<EditorTool, string>> = {
  [EDITOR_TOOL.GROUND]: GROUND,
  [EDITOR_TOOL.PATH]: '1',
  [EDITOR_TOOL.STONE]: '2',
  [EDITOR_TOOL.ICE]: 's',
  [EDITOR_TOOL.CRYSTAL]: 'c',
  [EDITOR_TOOL.TELEPORT_IN]: TELEPORT_IN,
  [EDITOR_TOOL.TELEPORT_OUT]: TELEPORT_OUT,
}

const DEFAULT_MAP_INFO = {
  id: 0,
  title: 'my level',
  author: 'me',
  comments: '',
  money: 150,
}

// The map that the editor edits: 10 rows of 16 symbols. All the rules of the editor are here, without p5
export class EditorMap {
  #cells: string[][]
  #startDirection: number = DIRECTION.RIGHT
  #endDirection: number = DIRECTION.RIGHT

  constructor() {
    this.#cells = EditorMap.#createEmptyCells()
  }

  static #createEmptyCells() {
    return Array.from({ length: MAP_ROWS }, () =>
      Array.from({ length: MAP_COLUMNS }, () => GROUND),
    )
  }

  get rowsMap(): string[] {
    return this.#cells.map((row) => row.join(''))
  }

  get startDirection() {
    return this.#startDirection
  }

  get endDirection() {
    return this.#endDirection
  }

  isInside(column: number, row: number) {
    return (
      Number.isInteger(column) &&
      Number.isInteger(row) &&
      column >= 0 &&
      column < MAP_COLUMNS &&
      row >= 0 &&
      row < MAP_ROWS
    )
  }

  symbolAt(column: number, row: number) {
    return this.isInside(column, row) ? this.#cells[row][column] : null
  }

  clear() {
    this.#cells = EditorMap.#createEmptyCells()
    this.#startDirection = DIRECTION.RIGHT
    this.#endDirection = DIRECTION.RIGHT
  }

  // Applies the tool to the cell. Returns true when the map has changed
  paint(column: number, row: number, tool: EditorTool): boolean {
    if (!this.isInside(column, row)) {
      return false
    }

    switch (tool) {
      case EDITOR_TOOL.START:
        return this.#paintStart(column, row)
      case EDITOR_TOOL.END:
        return this.#paintEnd(column, row)
      case EDITOR_TOOL.JUMPER:
        return this.#paintJumper(column, row)
      case EDITOR_TOOL.TELEPORT_IN:
      case EDITOR_TOOL.TELEPORT_OUT:
        return this.#paintUnique(column, row, SYMBOL_BY_TOOL[tool] as string)
      default:
        return this.#setSymbol(column, row, SYMBOL_BY_TOOL[tool] as string)
    }
  }

  #setSymbol(column: number, row: number, symbol: string) {
    if (this.#cells[row][column] === symbol) {
      return false
    }
    this.#cells[row][column] = symbol
    return true
  }

  // The jumpers have the symbols 5, 6 and 7 (jump of 2, 3 and 4 tiles): painting a jumper again changes it
  #paintJumper(column: number, row: number) {
    const index = JUMPERS_CYCLE.indexOf(this.#cells[row][column])
    const next = JUMPERS_CYCLE[(index + 1) % JUMPERS_CYCLE.length]
    return this.#setSymbol(column, row, next)
  }

  // There can be only one tile with this symbol: the previous one becomes ground
  #paintUnique(column: number, row: number, symbol: string) {
    const isAlreadyThere = this.#cells[row][column] === symbol
    if (isAlreadyThere) {
      return false
    }
    this.#removeSymbol(symbol)
    this.#cells[row][column] = symbol
    return true
  }

  #removeSymbol(symbol: string) {
    this.#cells = this.#cells.map((cellsRow) =>
      cellsRow.map((cell) => (cell === symbol ? GROUND : cell)),
    )
  }

  #paintStart(column: number, row: number) {
    const directions = getInwardDirections(column, row)
    return this.#paintEdgeTile(column, row, START, directions, 'start')
  }

  #paintEnd(column: number, row: number) {
    const directions = getOutwardDirections(column, row)
    return this.#paintEdgeTile(column, row, END, directions, 'end')
  }

  // The start and the end tiles can only be on the edges of the map. The direction is the one that goes to
  // the inside (start) or to the outside (end). A corner has two: painting the same tile again changes it
  #paintEdgeTile(
    column: number,
    row: number,
    symbol: string,
    directions: number[],
    kind: 'start' | 'end',
  ) {
    if (directions.length === 0) {
      return false
    }

    const currentDirection =
      kind === 'start' ? this.#startDirection : this.#endDirection

    if (this.#cells[row][column] === symbol) {
      const index = directions.indexOf(currentDirection)
      const next = directions[(index + 1) % directions.length]
      if (next === currentDirection) {
        return false
      }
      this.#setDirection(kind, next)
      return true
    }

    this.#removeSymbol(symbol)
    this.#cells[row][column] = symbol
    this.#setDirection(kind, directions[0])
    return true
  }

  #setDirection(kind: 'start' | 'end', direction: number) {
    if (kind === 'start') {
      this.#startDirection = direction
    } else {
      this.#endDirection = direction
    }
  }

  toMapData(info: Partial<typeof DEFAULT_MAP_INFO> = {}): MapDataType {
    return {
      ...DEFAULT_MAP_INFO,
      ...info,
      rowsMap: this.rowsMap,
      startDirection: this.#startDirection,
      endDirection: this.#endDirection,
    }
  }
}
