import { describe, expect, test, beforeEach } from 'vitest'
import { Game } from '../src/Game'
import { StateManager } from '../src/StateManager'
import { LevelsDataProvider } from '../src/levels/LevelsDataProvider'
import { Images } from '../src/resources/Images'
import { MODE } from '../src/constants/mode'
import { PLAYER_INITIAL_LIVES } from '../src/constants/player'
import { DIRECTION } from '../src/constants/direction'
import { Player } from '../src/player/Player'
import { Wallet } from '../src/player/Wallet'
import { Enemy } from '../src/enemies/Enemy'
import { Missile } from '../src/towers/Missile'
import { FlyIndicator } from '../src/hud/FlyIndicator'
import { ExplosionEnemy } from '../src/particles/explosions/ExplosionEnemy'
import { ExplosionMagicFireball } from '../src/particles/explosions/ExplosionMagicFireball'
import { ExplosionMagicIceball } from '../src/particles/explosions/ExplosionMagicIceball'
import { MapDataType } from '../src/types/mapDataType'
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

// a different map with a different amount of money
const LEVEL_B: MapDataType = {
  ...LEVEL_A,
  id: 2,
  title: 'level b',
  rowsMap: [
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '0000000000000000',
    '1111111111111x00',
    '1000000000000000',
    '1000000000000000',
    '0000000000000000',
    'y000000000000000',
    '0000000000000000',
  ],
  money: 400,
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

let game: Game
let stateManager: StateManager

beforeEach(() => {
  loadImagesForGame()
  const levelsDataProvider = LevelsDataProvider.getInstance()
  levelsDataProvider.initLevels([LEVEL_A, LEVEL_B])
  stateManager = StateManager.getInstance(StateManager.STATE_MENU_MAIN)
  game = Game.getInstance(MODE.NORMAL, stateManager, levelsDataProvider)
})

// what a level in progress leaves behind
const leaveTracesOfAPlayedLevel = () => {
  const wallet = Wallet.getInstance(MODE.NORMAL, 0)
  wallet.decreaseMoney(100)

  const player = Player.getInstance()
  player.decreaseLives()
  player.increaseScore(250)
  player.increaseWave()
  player.increaseWave()

  Enemy.waveEnemies = 7
  Enemy.createEnemyTime = 12
  Enemy.allowCreateEnemies = false

  Missile.instances.push({} as Missile)
  FlyIndicator.instances.push({} as FlyIndicator)
  ExplosionEnemy.instances.push({} as ExplosionEnemy)
  ExplosionMagicFireball.instances.push({} as ExplosionMagicFireball)
  ExplosionMagicIceball.instances.push({} as ExplosionMagicIceball)

  stateManager.setPause()
}

describe('loadLevel after playing another level', () => {
  beforeEach(() => {
    game.loadLevel(LEVEL_A.id)
    leaveTracesOfAPlayedLevel()
    game.loadLevel(LEVEL_B.id)
  })

  test('the wallet has the money of the new level', () => {
    expect(Wallet.getInstance(MODE.NORMAL, 0).money).toBe(LEVEL_B.money)
  })

  test('the player starts again with the initial lives, no score and the first wave', () => {
    const player = Player.getInstance()

    expect(player.lives).toBe(PLAYER_INITIAL_LIVES)
    expect(player.score).toBe(0)
    expect(player.wave).toBe(1)
  })

  test('the enemies start being created from the beginning', () => {
    expect(Enemy.waveEnemies).toBe(0)
    expect(Enemy.createEnemyTime).toBe(0)
    expect(Enemy.allowCreateEnemies).toBe(true)
  })

  test('there are no missiles, explosions or fly indicators left', () => {
    expect(Missile.instances).toHaveLength(0)
    expect(FlyIndicator.instances).toHaveLength(0)
    expect(ExplosionEnemy.instances).toHaveLength(0)
    expect(ExplosionMagicFireball.instances).toHaveLength(0)
    expect(ExplosionMagicIceball.instances).toHaveLength(0)
  })
})

describe('loadLevel keeps nothing of the map of the previous level', () => {
  const countTiles = () => ({
    orange: game.tilesManager.getAllOrangeTiles.length,
    path: game.tilesManager.getAllPathTiles.length,
  })

  test('the tiles of a level are the same whether it is the first level or not', () => {
    game.loadLevel(LEVEL_B.id)
    const tilesOfLevelB = countTiles()

    game.loadLevel(LEVEL_A.id)
    game.loadLevel(LEVEL_B.id)

    expect(countTiles()).toStrictEqual(tilesOfLevelB)
  })
})
