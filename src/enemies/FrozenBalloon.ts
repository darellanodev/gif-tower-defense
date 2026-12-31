import { FROZEN_BALLOON, ENEMY_SIZE } from '../constants/enemy'
import { PANEL_HEIGHT } from '../constants/panel'
import { Position } from '../types/position'
import { P5 } from '../utils/P5'

// balloon with the seconds that an enemy is still frozen
export const drawFrozenBalloon = (enemy: Position, seconds: number) => {
  const { WIDTH, HEIGHT, TAIL } = FROZEN_BALLOON
  const centerX = enemy.x + ENEMY_SIZE / 2
  // in the first row the menu would hide it, so it goes under the enemy
  const isUnder = enemy.y - HEIGHT - TAIL < PANEL_HEIGHT
  const top = isUnder ? enemy.y + ENEMY_SIZE + TAIL : enemy.y - HEIGHT - TAIL
  const tailBase = isUnder ? top : top + HEIGHT
  const tailTip = isUnder ? tailBase - TAIL : tailBase + TAIL

  P5.p5.push()
  P5.p5.rectMode(P5.p5.CORNER)
  P5.p5.noStroke()
  P5.p5.fill('white')
  P5.p5.rect(centerX - WIDTH / 2, top, WIDTH, HEIGHT, HEIGHT / 2)
  P5.p5.triangle(
    centerX - TAIL,
    tailBase,
    centerX + TAIL,
    tailBase,
    centerX,
    tailTip,
  )
  P5.p5.fill('black')
  P5.p5.textSize(12)
  P5.p5.textAlign(P5.p5.CENTER, P5.p5.CENTER)
  P5.p5.text(`${seconds}s`, centerX, top + HEIGHT / 2)
  P5.p5.pop()
}
