import { TilesManager } from '../levels/tiles/TilesManager'
import { createTilesManagerFromMap } from '../levels/tiles/TilesManagerFromMap'
import { Position } from '../types/position'
import { MapDataType } from '../types/mapDataType'
import { TextProperties } from '../hud/TextProperties'
import { P5 } from '../utils/P5'
import { MINIMAP_SCALE, MINIMAP_TEXT } from '../constants/button'

export class MiniMap {
  #tilesManager: TilesManager
  #type: number
  #author: string
  #title: string
  #levelId: number

  #position: Position
  #textProperties: TextProperties

  constructor(
    levelMap: MapDataType,
    type: number,
    position: Position = { x: 0, y: 0 },
  ) {
    this.#position = position
    this.#type = type

    this.#author = levelMap.author
    this.#title = levelMap.title
    this.#levelId = levelMap.id

    this.#tilesManager = createTilesManagerFromMap(levelMap)

    this.#textProperties = new TextProperties()
  }

  get levelId() {
    return this.#levelId
  }

  set position(position: Position) {
    this.#position.x = position.x
    this.#position.y = position.y
  }

  draw() {
    this.#tilesManager.drawAll(
      MINIMAP_SCALE,
      this.#position.x,
      this.#position.y,
    )
    this.#textProperties.setForHudData()
    this.#drawMiniMapWhenTextLeft()
    this.#drawMiniMapWhenTextDown()
  }

  #drawMiniMapWhenTextLeft() {
    if (this.#type === MINIMAP_TEXT.LEFT) {
      this.#drawTitleMapTextLeft()
    }
  }

  #drawMiniMapWhenTextDown() {
    if (this.#type === MINIMAP_TEXT.DOWN) {
      this.#drawTitleMapTextDown()
    }
  }

  #drawTitleMapTextLeft() {
    P5.p5.text(this.#title, this.#position.x, this.#position.y + 102)
    P5.p5.text(`By ${this.#author}`, this.#position.x, this.#position.y + 118)
  }
  #drawTitleMapTextDown() {
    P5.p5.text(this.#title, this.#position.x - 170, this.#position.y + 71)
    P5.p5.text(
      `By ${this.#author}`,
      this.#position.x - 170,
      this.#position.y + 88,
    )
  }
}
