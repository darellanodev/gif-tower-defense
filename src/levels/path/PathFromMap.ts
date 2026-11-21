import { TILE_CREATION_MARGIN_TOP, TILE_SIZE } from '../../constants/tile'
import { JUMPER } from '../../constants/jumper'
import { MapDataType } from '../../types/mapDataType'
import { TileEnd } from '../tiles/TileEnd'
import { TileIce } from '../tiles/TileIce'
import { TileJumper } from '../tiles/TileJumper'
import { TilePath } from '../tiles/TilePath'
import { TileStart } from '../tiles/TileStart'
import { TileTeleportIn } from '../tiles/TileTeleportIn'
import { TileTeleportOut } from '../tiles/TileTeleportOut'
import { Path } from './Path'

// Builds the path of a level without images and without the singleton creators of the tiles. It is used to
// check a map (for example in the editor). It returns null when the map has no start tile or no end tile.
export const createPathFromMap = (levelMap: MapDataType): Path | null => {
  let startTile: TileStart | null = null
  let endTile: TileEnd | null = null
  const pathTiles: TilePath[] = []

  levelMap.rowsMap.forEach((row, rowIndex) => {
    const y = TILE_SIZE * (rowIndex + 1) + TILE_CREATION_MARGIN_TOP
    row
      .trim()
      .split('')
      .forEach((symbol, column) => {
        const position = { x: TILE_SIZE * column, y }
        if (symbol === 'x' && startTile === null) {
          startTile = new TileStart(null, position, levelMap.startDirection)
        } else if (symbol === 'y' && endTile === null) {
          endTile = new TileEnd(null, position)
        } else if (symbol === '1') {
          pathTiles.push(new TilePath(position))
        } else if (symbol === 's') {
          pathTiles.push(new TileIce(position))
        } else if (symbol === 'p') {
          pathTiles.push(new TileTeleportIn(position))
        } else if (symbol === 'q') {
          pathTiles.push(new TileTeleportOut(position))
        } else if (JUMPER.SYMBOLS.includes(symbol)) {
          pathTiles.push(
            new TileJumper(null, position, JUMPER.DISTANCE_BY_SYMBOL[symbol]),
          )
        }
      })
  })

  if (startTile === null || endTile === null) {
    return null
  }
  return new Path(startTile, endTile, pathTiles)
}
