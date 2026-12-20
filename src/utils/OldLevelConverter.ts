import { MapDataType } from '../types/mapDataType'
import { AllLevels } from '../levels/levelsData/AllLevels'
import { Config } from '../Config'
import { quoteText } from '../editor/LevelCode'
import { createPathFromMap } from '../levels/path/PathFromMap'
import { cleanLegacyText } from './LegacyText'
import { splitOldLevelFields } from './OldLevelFields'

const MAP_DATA_VALUES = 5
const MIN_DIRECTION = 1
const MAX_DIRECTION = 4

type NewLevelData = {
  author: string
  id: number
  title: string
  comments: string
  rowsmap: string[]
  money: number
  startDirection: number
  endDirection: number
}

const UNREADABLE_LEVEL: NewLevelData = {
  author: '',
  id: NaN,
  title: '',
  comments: '',
  rowsmap: [],
  money: NaN,
  startDirection: NaN,
  endDirection: NaN,
}

export class OldLevelConverter {
  #oldLevelData: string
  #newLevelData: NewLevelData = UNREADABLE_LEVEL
  // example of an oldLevelData: "(12,'question','ocliboy','0000000000000000,x111111111111110,0000002222220010,0111020000002010,0101000022220010,0101000020000010,0101000000000010,0101000020000010,0101111111111110,0y00000000000000@1,3,50,450,150',1297020179,'127.0.0.1',0,288,3),"
  constructor(oldLevelData: string) {
    this.#oldLevelData = oldLevelData
    this.#convert()
  }
  // a line that can not be read gives a level without map, so it is never valid
  #convert() {
    const fields = splitOldLevelFields(this.#oldLevelData)
    if (fields === null) {
      return
    }
    const mapParts = fields[3].split('@')
    if (mapParts.length !== 2) {
      return
    }
    const mapData = mapParts[1].trim().split(',')
    if (mapData.length !== MAP_DATA_VALUES) {
      return
    }

    this.#newLevelData = {
      author: cleanLegacyText(fields[2]),
      id: Number.parseInt(fields[0]),
      title: cleanLegacyText(fields[1]),
      comments: '',
      rowsmap: this.#swapStartAndEndSymbols(mapParts[0].trim().split(',')),
      money: Number.parseInt(mapData[4]),
      // the new start tile is the legacy gateway ('y'), the second number of the legacy data
      startDirection: Number.parseInt(mapData[1]),
      // the new end tile is the legacy goal ('x'), the first number of the legacy data
      endDirection: Number.parseInt(mapData[0]),
    }
  }
  get #rowsmapText() {
    const rows = this.rowsmap
    return `
        '${rows[0]}',
        '${rows[1]}',
        '${rows[2]}',
        '${rows[3]}',
        '${rows[4]}',
        '${rows[5]}',
        '${rows[6]}',
        '${rows[7]}',
        '${rows[8]}',
        '${rows[9]}',
    `
  }
  // In the legacy game the enemies started in the 'y' tile and finished in the 'x' tile. In this game they start
  // in the 'x' tile and finish in the 'y' tile, so the symbols are swapped to keep the same route
  #swapStartAndEndSymbols(rows: string[]) {
    return rows.map((row) =>
      row
        .split('')
        .map((char) => (char === 'x' ? 'y' : char === 'y' ? 'x' : char))
        .join(''),
    )
  }

  get author() {
    return this.#newLevelData.author
  }

  get id() {
    return this.#newLevelData.id
  }
  get title() {
    return this.#newLevelData.title
  }
  get comments() {
    return this.#newLevelData.comments
  }
  get rowsmap() {
    return this.#newLevelData.rowsmap
  }
  get money() {
    return this.#newLevelData.money
  }
  get startDirection() {
    return this.#newLevelData.startDirection
  }
  get endDirection() {
    return this.#newLevelData.endDirection
  }
  #directionToText(direction: number): string {
    const directionMap = {
      1: 'DIRECTION.LEFT',
      2: 'DIRECTION.RIGHT',
      3: 'DIRECTION.UP',
      4: 'DIRECTION.DOWN',
    }
    return (
      (directionMap as Record<number, string>)[direction] || 'DIRECTION.LEFT'
    )
  }
  get #startDirectionText() {
    return this.#directionToText(this.startDirection)
  }
  get #endDirectionText() {
    return this.#directionToText(this.endDirection)
  }

  get json() {
    return `
    {
      id: ${this.id},
      title: ${quoteText(this.title)},
      author: ${quoteText(this.author)},
      comments: ${quoteText(this.comments)},
      rowsMap: [
        ${this.#rowsmapText}
      ],
      money: ${this.money},
      startDirection: ${this.#startDirectionText},
      endDirection: ${this.#endDirectionText},
    },
`
  }

  toMapData(): MapDataType {
    return {
      id: this.id,
      title: this.title,
      author: this.author,
      comments: this.comments,
      rowsMap: this.rowsmap,
      money: this.money,
      startDirection: this.startDirection,
      endDirection: this.endDirection,
    }
  }

  // Two levels with the same key are the same level to play: the same map and the same directions. The title,
  // the author and the id do not matter
  static getMapKey(level: MapDataType): string {
    return `${level.rowsMap.join(',')}|${level.startDirection}|${level.endDirection}`
  }

  get mapKey(): string {
    return OldLevelConverter.getMapKey(this.toMapData())
  }

  #existsInAvailableTiles(availableTiles: string[], character: string) {
    const found = availableTiles.find((elem) => elem === character)
    if (found === undefined) {
      return false
    }
    return true
  }

  canBeConverted(availableTiles: string[]): boolean {
    if (this.rowsmap.length === 0) {
      return false
    }
    for (const row of this.rowsmap) {
      const chars = row.split('')
      for (const char of chars) {
        if (!this.#existsInAvailableTiles(availableTiles, char)) {
          return false
        }
      }
    }
    return true
  }
  #isValidDirection(direction: number) {
    return direction >= MIN_DIRECTION && direction <= MAX_DIRECTION
  }
  // A valid map has 10 rows of 16 symbols, one start (x) and one end (y) tile, and a teleport out (q) for the
  // teleport in (p): there is at most one pair. The directions are 1-4 and there is money to build.
  hasValidMap(): boolean {
    const rowsMap = this.rowsmap
    const symbols = rowsMap.join('')
    const count = (symbol: string) => symbols.split(symbol).length - 1

    return (
      rowsMap.length === 10 &&
      rowsMap.every((row) => row.length === 16) &&
      count('x') === 1 &&
      count('y') === 1 &&
      count('p') === count('q') &&
      count('p') <= 1 &&
      this.#isValidDirection(this.startDirection) &&
      this.#isValidDirection(this.endDirection) &&
      Number.isInteger(this.money)
    )
  }

  // The level is playable only if the enemies arrive at the end tile with the rules of the game
  reachesEnd(): boolean {
    if (!this.hasValidMap()) {
      return false
    }
    const path = createPathFromMap(this.toMapData())
    if (path === null) {
      return false
    }
    path.makeOrders()
    return path.endReached
  }

  existsLevelId(allLevels: MapDataType[], processedLevel: string) {
    return allLevels.some((level) =>
      new RegExp(`\\(${level.id},`).test(processedLevel),
    )
  }
  // knownMapKeys has the keys (mapKey) of the levels that are already in the game: the same level is not added twice
  shouldSkipLevel(
    limit: number,
    totalProcessed: number,
    knownMapKeys: ReadonlySet<string> = new Set(),
  ) {
    return (
      !this.canBeConverted(Config.availableTiles) ||
      !this.hasValidMap() ||
      this.existsLevelId(AllLevels.data, this.#oldLevelData) ||
      (limit !== 0 && totalProcessed >= limit) ||
      knownMapKeys.has(this.mapKey) ||
      !this.reachesEnd()
    )
  }
}
