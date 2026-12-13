import { formatLevelAsCode } from '../editor/LevelCode'
import { MapDataType } from '../types/mapDataType'

const HEADER = [
  "import { MapDataType } from '../../types/mapDataType'",
  "import { DIRECTION } from '../../constants/direction'",
  '',
  '// cSpell:disable',
  '',
  'export class AllLevels {',
  '  static data: MapDataType[] = [',
  '',
].join('\n')

const FOOTER = ['  ]', '}', '// cSpell:enable', ''].join('\n')

// The whole content of src/levels/levelsData/AllLevels.ts (with the line endings of the source files)
export const formatAllLevelsFile = (levels: MapDataType[]): string =>
  `${HEADER}${levels.map(formatLevelAsCode).join('')}${FOOTER}`.replace(
    /\n/g,
    '\r\n',
  )
