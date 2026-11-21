import { Images } from '../../resources/Images'
import { Player } from '../../player/Player'
import { TowerGreenCreator } from '../../towers/creators/TowerGreenCreator'
import { TowerRedCreator } from '../../towers/creators/TowerRedCreator'
import { TowerYellowCreator } from '../../towers/creators/TowerYellowCreator'
import { MapDataType } from '../../types/mapDataType'
import { TileBlackCreator } from './creators/TileBlackCreator'
import { TileCrystalCreator } from './creators/TileCrystalCreator'
import { TileEndCreator } from './creators/TileEndCreator'
import { TileJumperCreator } from './creators/TileJumperCreator'
import { TileOrangeCreator } from './creators/TileOrangeCreator'
import { TilePathCreator } from './creators/TilePathCreator'
import { TileStartCreator } from './creators/TileStartCreator'
import { TileTeleportCreator } from './creators/TileTeleportCreator'
import { TilesManager } from './TilesManager'

// All the tiles of a map, to draw it (mini-maps, editor). The game creates its tiles with TileSystem
export const createTilesManagerFromMap = (
  levelMap: MapDataType,
): TilesManager => {
  const player = Player.getInstance()
  const tilesManager = new TilesManager()

  const tileBlackCreator = TileBlackCreator.getInstance(Images.tileImages)
  tileBlackCreator.setLevelMap(levelMap)
  tileBlackCreator.create(tilesManager)

  const tileOrangeCreator = TileOrangeCreator.getInstance(
    Images.tileImages,
    player,
    TowerGreenCreator.getInstance(Images.greenTowerImages),
    TowerRedCreator.getInstance(Images.redTowerImages),
    TowerYellowCreator.getInstance(Images.yellowTowerImages, player),
  )
  tileOrangeCreator.setLevelMap(levelMap)
  tileOrangeCreator.create(tilesManager)

  const tileStartCreator = TileStartCreator.getInstance(Images.tileImages)
  tileStartCreator.setLevelMap(levelMap)
  tileStartCreator.create(tilesManager)

  const tileEndCreator = TileEndCreator.getInstance(Images.tileImages)
  tileEndCreator.setLevelMap(levelMap)
  tileEndCreator.create(tilesManager)

  const tilePathCreator = TilePathCreator.getInstance()
  tilePathCreator.setLevelMap(levelMap)
  tilePathCreator.create(tilesManager)

  const tileCrystalCreator = TileCrystalCreator.getInstance(Images.tileImages)
  tileCrystalCreator.setLevelMap(levelMap)
  tileCrystalCreator.create(tilesManager)

  const tileJumperCreator = TileJumperCreator.getInstance(Images.tileImages)
  tileJumperCreator.setLevelMap(levelMap)
  tileJumperCreator.create(tilesManager)

  const tileTeleportCreator = TileTeleportCreator.getInstance()
  tileTeleportCreator.setLevelMap(levelMap)
  tileTeleportCreator.create(tilesManager)

  return tilesManager
}
