import { DIRECTION } from '../constants/direction'
import { MapDataType } from '../types/mapDataType'

const directionName = (direction: number) => {
  const entry = Object.entries(DIRECTION).find(
    ([, value]) => value === direction,
  )
  if (entry === undefined) {
    throw new Error(`Unknown direction: ${direction}`)
  }
  return entry[0]
}

export const quoteText = (text: string) =>
  `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`

// The level as an entry for the list of src/levels/levelsData/AllLevels.ts, ready to paste
export const formatLevelAsCode = (map: MapDataType): string => {
  const rows = map.rowsMap.map((row) => `        '${row}',`).join('\n')

  return [
    '    {',
    `      id: ${map.id},`,
    `      title: ${quoteText(map.title)},`,
    `      author: ${quoteText(map.author)},`,
    `      comments: ${quoteText(map.comments)},`,
    '      rowsMap: [',
    rows,
    '      ],',
    `      money: ${map.money},`,
    `      startDirection: DIRECTION.${directionName(map.startDirection)},`,
    `      endDirection: DIRECTION.${directionName(map.endDirection)},`,
    '    },',
    '',
  ].join('\n')
}
