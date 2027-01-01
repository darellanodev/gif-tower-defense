import type p5 from 'p5'
import { GameSpeed } from '../../src/GameSpeed'
import { StateManager } from '../../src/StateManager'
import { Button } from '../../src/hud/buttons/Button'
import { HudSystem } from '../../src/hud/HudSystem'
import { Controls } from '../../src/player/Controls'
import { Player } from '../../src/player/Player'
import { Wallet } from '../../src/player/Wallet'
import { Images } from '../../src/resources/Images'
import { MapDataType } from '../../src/types/mapDataType'
import { P5 } from '../../src/utils/P5'
import { MODE } from '../../src/constants/mode'

test('the influence area is drawn above all the images of the HUD', () => {
  // records the names of the p5 functions that are called
  const calls: string[] = []
  P5.init(
    new Proxy(
      {},
      { get: (_target, name) => () => calls.push(String(name)) },
    ) as p5,
  )
  Images.hudImages = []
  Images.buttonSpeedImages = []
  Images.towerGreenButtonImages = []
  Images.towerRedButtonImages = []
  Images.towerYellowButtonImages = []
  Images.magicUFOButtonImages = []
  Images.magicFireballButtonImages = []
  Images.magicIceballButtonImages = []

  const wallet = Wallet.getInstance(MODE.NORMAL, 100)
  const pauseButton = new Button({ x: 0, y: 0 }, { w: 1, h: 1 }, [])
  const hudSystem = new HudSystem(
    Player.getInstance(),
    pauseButton,
    wallet,
    StateManager.getInstance(StateManager.STATE_PLAY_SURVIVAL),
    false,
    new GameSpeed(),
  )
  hudSystem.createHuds(wallet, { title: 't', author: 'a' } as MapDataType)
  // the mouse is over an empty orange tile: a circle shows the range
  hudSystem.setControls({
    mouseTileOrangeOver: { hasTower: () => false, position: { x: 0, y: 0 } },
    drawHudBackgroundWhenTowerNotExists: () => {},
    drawInfluenceAreaWhenTowerNotExists: () => P5.p5.circle(0, 0, 1),
  } as unknown as Controls)

  hudSystem.draw()

  expect(calls).toContain('circle')
  expect(calls.indexOf('circle')).toBeGreaterThan(calls.lastIndexOf('image'))
})
