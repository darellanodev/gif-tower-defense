import type p5 from 'p5'
import { vi } from 'vitest'
import { Game } from '../src/Game'
import { StateManager } from '../src/StateManager'
import { HudSystem } from '../src/hud/HudSystem'
import { LevelsDataProvider } from '../src/levels/LevelsDataProvider'
import { MagicSystem } from '../src/magics/MagicSystem'
import { Images } from '../src/resources/Images'
import { MODE } from '../src/constants/mode'
import { DIRECTION } from '../src/constants/direction'
import { MapDataType } from '../src/types/mapDataType'
import { P5 } from '../src/utils/P5'
import { images } from './helpers/imagesResources'

const LEVEL_A: MapDataType = {
  id: 1,
  title: 'level a',
  author: 'test',
  comments: '',
  rowsMap: [
    '111111111111111x',
    '1000000000000000',
    '1011111111111111',
    '1010000000000001',
    '1010000111111101',
    '1011111100000101',
    '1000000000000101',
    '1111111111111101',
    '0000000000000001',
    'y111111111111111',
  ],
  money: 150,
  startDirection: DIRECTION.LEFT,
  endDirection: DIRECTION.LEFT,
}

const loadImagesForGame = () => {
  Images.tileImages = images
  Images.greenTowerImages = images
  Images.redTowerImages = images
  Images.yellowTowerImages = images
  Images.hudImages = images
  Images.towerGreenButtonImages = images
  Images.towerRedButtonImages = images
  Images.towerYellowButtonImages = images
  Images.buttonPauseImages = images
  Images.buttonSpeedImages = images
  Images.magicUFOButtonImages = images
  Images.magicFireballButtonImages = images
  Images.magicIceballButtonImages = images
  Images.magicUFOImages = images
  Images.enemiesImages = images
}

test('the magic balls are drawn under the menu bar and the UFOs over it', () => {
  P5.init(new Proxy({}, { get: () => () => {} }) as p5)
  loadImagesForGame()
  const drawn: string[] = []
  vi.spyOn(MagicSystem.prototype, 'drawBalls').mockImplementation(() => {
    drawn.push('balls')
  })
  vi.spyOn(HudSystem.prototype, 'draw').mockImplementation(() => {
    drawn.push('menu')
  })
  vi.spyOn(MagicSystem.prototype, 'drawUFOs').mockImplementation(() => {
    drawn.push('ufos')
  })
  const levelsDataProvider = LevelsDataProvider.getInstance()
  levelsDataProvider.initLevels([LEVEL_A])
  const game = Game.getInstance(
    MODE.NORMAL,
    StateManager.getInstance(StateManager.STATE_PLAY_SURVIVAL),
    levelsDataProvider,
  )
  game.loadLevel(LEVEL_A.id)

  game.draw()

  expect(drawn).toStrictEqual(['balls', 'menu', 'ufos'])
})
