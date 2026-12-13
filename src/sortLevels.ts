import { AllLevels } from './levels/levelsData/AllLevels'
import { SorterLevels } from './utils/SorterLevels'
import { formatAllLevelsFile } from './utils/AllLevelsFile'
import * as fs from 'fs'

function sortLevels() {
  const sorterLevels = new SorterLevels(AllLevels.data)
  const sortedLevels = sorterLevels.sort()

  fs.writeFileSync(
    './src/levels/levelsData/AllLevelsSorted.ts',
    formatAllLevelsFile(sortedLevels),
  )
}

sortLevels()
