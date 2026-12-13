import { Config } from './Config'
import { AllLevels } from './levels/levelsData/AllLevels'
import { OldLevelConverter } from './utils/OldLevelConverter'
import { OldLevelConverterFiles } from './utils/OldLevelConverterFiles'

// A level is converted only if it is valid, the enemies reach its end tile and it is not already in the game.
// The levels that are not converted stay in oldLevels.txt.
function convertOldFormatLevels(limit: number) {
  const oldLevelsConverterFiles = new OldLevelConverterFiles()

  const oldLevels = oldLevelsConverterFiles.oldLevels
  const oldLevelsProcessed = oldLevelsConverterFiles.oldLevelsProcessed

  const convertedLevels: string[] = []
  const finalOldLevels: string[] = []
  const knownMapKeys = new Set(AllLevels.data.map(OldLevelConverter.getMapKey))
  let totalProcessed = 0

  for (const oldLevel of oldLevels) {
    const oldLevelConverter = new OldLevelConverter(oldLevel)

    if (
      oldLevelConverter.shouldSkipLevel(limit, totalProcessed, knownMapKeys)
    ) {
      finalOldLevels.push(oldLevel)
      continue
    }

    convertedLevels.push(oldLevelConverter.json)
    oldLevelsProcessed.push(oldLevel)
    knownMapKeys.add(oldLevelConverter.mapKey)

    totalProcessed++
  }
  oldLevelsConverterFiles.writeOldLevelsConverted(convertedLevels)
  oldLevelsConverterFiles.writeOldLevels(finalOldLevels)
  oldLevelsConverterFiles.writeOldLevelsProcessed(oldLevelsProcessed)

  console.log(
    `The limit is set to ${limit}. Total levels processed: ${totalProcessed}`,
  )
}

convertOldFormatLevels(Config.oldLevelsConverterLimit)
