import { Button } from './Button'
import { GameSpeed } from '../../GameSpeed'
import { Images } from '../../resources/Images'
import { Position } from '../../types/position'
import { P5 } from '../../utils/P5'
import { PositionInsideRectangle } from '../../utils/PositionInsideRectangle'

const POSITION = { x: 268, y: 58 }
const SIZE = { w: 75, h: 23 }
const IMAGE_OFFSET = { x: 38, y: 3 }

export class SpeedButton extends Button {
  #gameSpeed: GameSpeed

  constructor(gameSpeed: GameSpeed) {
    super(POSITION, SIZE, Images.buttonSpeedImages, IMAGE_OFFSET)
    this.#gameSpeed = gameSpeed
  }

  static contains(position: Position) {
    return new PositionInsideRectangle().isPositionInsideRectangle(
      position,
      POSITION,
      SIZE,
    )
  }

  draw() {
    // Derive the active appearance from the same state as the S key.
    this.isChecked = this.#gameSpeed.updatesPerFrame !== 1
    super.draw()
    P5.p5.push()
    P5.p5.noStroke()
    P5.p5.fill('white')
    P5.p5.textSize(11)
    P5.p5.textAlign(P5.p5.CENTER, P5.p5.CENTER)
    P5.p5.text(this.#gameSpeed.label.replace('x', '×'), 325, 69.5)
    P5.p5.pop()
  }
}
