import { describe, expect } from 'vitest'
import {
  getInwardDirections,
  getOutwardDirections,
} from '../../src/editor/EdgeDirections'
import { AllLevels } from '../../src/levels/levelsData/AllLevels'
import { MapDataType } from '../../src/types/mapDataType'

// The first levels were written by hand with irregular directions. They are not checked.
// Do not add more ids: a new level must have the start and end tiles well oriented.
const KNOWN_IRREGULAR_LEVEL_IDS = [7, 18, 20, 21, 23, 24, 25]

type Cell = { column: number; row: number }

const findSymbol = (rowsMap: string[], symbol: string): Cell => {
  const row = rowsMap.findIndex((rowSymbols) => rowSymbols.includes(symbol))
  return { column: rowsMap[row].indexOf(symbol), row }
}

const levelsToCheck = AllLevels.data
  .filter((level) => !KNOWN_IRREGULAR_LEVEL_IDS.includes(level.id))
  .map((level) => [level.id, level.title, level])

describe('start and end tiles of AllLevels', () => {
  test.each(levelsToCheck)(
    'level %i (%s): the start tile x is on the edge and the enemies enter in the map',
    (_id, _title, level) => {
      const map = level as MapDataType
      const start = findSymbol(map.rowsMap, 'x')

      expect(
        getInwardDirections(start.column, start.row, map.rowsMap.length),
      ).toContain(map.startDirection)
    },
  )

  test.each(levelsToCheck)(
    'level %i (%s): the end tile y is on the edge and the enemies leave the map',
    (_id, _title, level) => {
      const map = level as MapDataType
      const end = findSymbol(map.rowsMap, 'y')

      expect(
        getOutwardDirections(end.column, end.row, map.rowsMap.length),
      ).toContain(map.endDirection)
    },
  )
})
