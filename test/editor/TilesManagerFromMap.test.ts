import { beforeEach, describe, expect } from 'vitest'
import { DIRECTION } from '../../src/constants/direction'
import { TILE_CREATION_MARGIN_TOP, TILE_SIZE } from '../../src/constants/tile'
import { EditorMap } from '../../src/editor/EditorMap'
import { EDITOR_TOOL, EDITOR_TOOLS } from '../../src/editor/editorConstants'
import { AllLevels } from '../../src/levels/levelsData/AllLevels'
import { TilesManager } from '../../src/levels/tiles/TilesManager'
import { createTilesManagerFromMap } from '../../src/levels/tiles/TilesManagerFromMap'
import { Images } from '../../src/resources/Images'
import { MapDataType } from '../../src/types/mapDataType'
import { images } from '../helpers/imagesResources'

let map: EditorMap

beforeEach(() => {
  map = new EditorMap()
  // the tiles of the map are created with the images of the game: here they are fake images
  Images.tileImages = images
  Images.greenTowerImages = images
  Images.redTowerImages = images
  Images.yellowTowerImages = images
})

const create = () => createTilesManagerFromMap(map.toMapData())

// every tile of the map is one tile object: path tiles include the ice, jumper and teleport tiles
const countTiles = (tilesManager: TilesManager) =>
  tilesManager.getAllOrangeTiles.length +
  tilesManager.getAllBlackTiles.length +
  tilesManager.getAllCrystals.length +
  tilesManager.getAllPathTiles.length +
  (tilesManager.tileStart === null ? 0 : 1) +
  (tilesManager.tileEnd === null ? 0 : 1)

describe('an empty map (the editor starts with it)', () => {
  test('all the tiles are ground, where the player can build', () => {
    expect(create().getAllOrangeTiles).toHaveLength(160)
  })

  test('there is no start tile and no end tile, and it does not fail', () => {
    const tilesManager = create()

    expect([tilesManager.tileStart, tilesManager.tileEnd]).toStrictEqual([
      null,
      null,
    ])
  })
})

describe('the tiles of every tool', () => {
  test('a path tile is not ground anymore', () => {
    map.paint(3, 3, EDITOR_TOOL.PATH)

    const tilesManager = create()

    expect(tilesManager.getAllOrangeTiles).toHaveLength(159)
    expect(tilesManager.getAllPathTiles).toHaveLength(1)
  })

  test('a stone is a black tile', () => {
    map.paint(3, 3, EDITOR_TOOL.STONE)

    expect(create().getAllBlackTiles).toHaveLength(1)
  })

  test('a crystal is a crystal', () => {
    map.paint(3, 3, EDITOR_TOOL.CRYSTAL)

    expect(create().getAllCrystals).toHaveLength(1)
  })

  test('an ice tile is an ice tile and also a path tile', () => {
    map.paint(3, 3, EDITOR_TOOL.ICE)

    const tilesManager = create()

    expect(tilesManager.getAllIceTiles).toHaveLength(1)
    expect(tilesManager.getAllPathTiles).toHaveLength(1)
  })

  test('the jumpers have the jump distance of their symbol', () => {
    map.paint(3, 3, EDITOR_TOOL.JUMPER)
    map.paint(4, 3, EDITOR_TOOL.JUMPER)
    map.paint(4, 3, EDITOR_TOOL.JUMPER)

    const distances = create().getAllJumperTiles.map(
      (tile) => tile.jumpDistance,
    )

    expect(distances).toStrictEqual([2, 3])
  })

  test('the teleports are created', () => {
    map.paint(3, 3, EDITOR_TOOL.TELEPORT_IN)
    map.paint(8, 3, EDITOR_TOOL.TELEPORT_OUT)

    const tilesManager = create()

    expect(tilesManager.getAllTeleportInTiles).toHaveLength(1)
    expect(tilesManager.getAllTeleportOutTiles).toHaveLength(1)
  })

  test('the start tile is created in the position of its cell', () => {
    map.paint(0, 4, EDITOR_TOOL.START)

    const position = create().tileStart?.position

    expect(position).toStrictEqual({
      x: 0,
      y: TILE_SIZE * 5 + TILE_CREATION_MARGIN_TOP,
    })
  })

  test('the end tile is created', () => {
    map.paint(15, 4, EDITOR_TOOL.END)

    expect(create().tileEnd).not.toBeNull()
  })
})

describe('every cell of the map is exactly one tile', () => {
  test('after painting all the tools on different cells', () => {
    EDITOR_TOOLS.forEach((info, index) => {
      // the start and the end tiles can only be painted on the edges
      const isEdgeTool =
        info.tool === EDITOR_TOOL.START || info.tool === EDITOR_TOOL.END
      const column = isEdgeTool ? 0 : 2 + index
      const row = isEdgeTool ? 2 + index : 5
      map.paint(column, row, info.tool)
    })

    expect(countTiles(create())).toBe(160)
  })

  test('after painting a whole row with each tool in turn', () => {
    EDITOR_TOOLS.forEach((info, index) => {
      for (let column = 0; column < 16; column++) {
        map.paint(column, index, info.tool)
      }
    })

    expect(countTiles(create())).toBe(160)
  })

  test.each(AllLevels.data.map((level) => [level.id, level.title, level]))(
    'level %i (%s)',
    (_id, _title, level) => {
      const levelMap = level as MapDataType

      expect(countTiles(createTilesManagerFromMap(levelMap))).toBe(
        levelMap.rowsMap.length * 16,
      )
    },
  )
})

describe('the start direction', () => {
  test('the start tile image depends on the direction of the map', () => {
    map.paint(0, 4, EDITOR_TOOL.START)
    const data = map.toMapData()

    expect(data.startDirection).toBe(DIRECTION.RIGHT)
    expect(createTilesManagerFromMap(data).tileStart).not.toBeNull()
  })
})
