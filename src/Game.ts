import { Path } from './levels/path/Path'
import { Player } from './player/Player'
import { Images } from './resources/Images'
import { Wallet } from './player/Wallet'
import { Controls } from './player/Controls'
import { LevelsDataProvider } from './levels/LevelsDataProvider'
import { ExplosionMagicFireball } from './particles/explosions/ExplosionMagicFireball'
import { ExplosionMagicIceball } from './particles/explosions/ExplosionMagicIceball'
import { FlyIndicator } from './hud/FlyIndicator'
import { P5 } from './utils/P5'
import { Missile } from './towers/Missile'
import { StateManager } from './StateManager'
import { TilesManager } from './levels/tiles/TilesManager'
import { PathStartEnemiesPosition } from './levels/path/PathStartEnemiesPosition'
import { ButtonPauseCreator } from './hud/buttons/ButtonPauseCreator'
import { Button } from './hud/buttons/Button'
import { EnemySystem } from './enemies/EnemySystem'
import { HudSystem } from './hud/HudSystem'
import { ExplosionEnemy } from './particles/explosions/ExplosionEnemy'
import { Enemy } from './enemies/Enemy'
import { TileSystem } from './levels/tiles/TileSystem'
import { CrystalSystem } from './levels/tiles/CrystalSystem'
import { MagicSystem } from './magics/MagicSystem'
import { TowerSystem } from './towers/TowerSystem'
import { COLOR } from './constants/color'
import { MapDataType } from './types/mapDataType'
import { MODE } from './constants/mode'
import { InfluenceArea } from './towers/InfluenceArea'
import { PANEL_HEIGHT } from './constants/panel'
import { GameSpeed } from './GameSpeed'

export class Game {
  static #instance: Game | null = null

  #enemySystem!: EnemySystem
  #hudSystem!: HudSystem
  #tileSystem!: TileSystem
  #crystalSystem!: CrystalSystem
  #magicSystem!: MagicSystem
  #towerSystem!: TowerSystem
  #player: Player
  #wallet: Wallet | null = null
  #controls: Controls | null = null
  #levelsDataProvider: LevelsDataProvider
  #shouldInstantiateBoss: boolean = false
  #shouldInstantiateEnemies: boolean = false
  #stateManager: StateManager
  #tilesManager: TilesManager
  #buttonPause: Button
  #gameMode: number
  #influenceArea: InfluenceArea | null
  #gameSpeed: GameSpeed = new GameSpeed()

  static getInstance(
    gameMode: number,
    stateManager: StateManager,
    levelsDataProvider: LevelsDataProvider,
  ) {
    if (Game.#instance === null) {
      Game.#instance = new Game(gameMode, stateManager, levelsDataProvider)
    }
    return Game.#instance
  }

  constructor(
    gameMode: number,
    stateManager: StateManager,
    levelsDataProvider: LevelsDataProvider,
  ) {
    if (Game.#instance !== null) {
      throw new Error(
        'Game is a singleton class. Use getInstance to get the instance of the Game.',
      )
    }
    this.#gameMode = gameMode
    this.#levelsDataProvider = levelsDataProvider
    this.#stateManager = stateManager
    this.#player = Player.getInstance()
    this.#tilesManager = new TilesManager()
    this.#buttonPause = ButtonPauseCreator.initializePauseButton()
    this.#influenceArea = InfluenceArea.getInstance()

    // assign the singleton instance
    Game.#instance = this
  }

  #AreAnySystemsNull() {
    return (
      !this.#enemySystem ||
      !this.#hudSystem ||
      !this.#tileSystem ||
      !this.#crystalSystem ||
      !this.#magicSystem ||
      !this.#towerSystem
    )
  }

  #validateSystems() {
    if (this.#AreAnySystemsNull()) {
      throw new Error('Some systems are not initialized correctly')
    }
  }

  // read only: the tiles of the level that is loaded (used by the tests)
  get tilesManager() {
    return this.#tilesManager
  }

  isGameModeTesting(): boolean {
    return this.#gameMode === MODE.TESTING
  }

  #initializeWallet(levelMap: MapDataType) {
    const gameMode = this.isGameModeTesting() ? MODE.TESTING : MODE.NORMAL
    this.#wallet = Wallet.getInstance(gameMode, levelMap.money)
    // getInstance returns the wallet of the previous level, if any
    this.#wallet.reset(gameMode, levelMap.money)
  }

  #initializeEnemySystem() {
    this.#enemySystem = new EnemySystem(
      this.#player,
      this.#wallet,
      this.#stateManager,
    )
  }

  #initializeMagicSystem() {
    this.#magicSystem = new MagicSystem(this.#enemySystem)
  }

  #initializeHudSystem() {
    this.#hudSystem = new HudSystem(
      this.#player,
      this.#buttonPause,
      this.#wallet!,
      this.#stateManager,
      this.isGameModeTesting(),
      this.#gameSpeed,
    )
  }

  #initializeTileSystem() {
    this.#tileSystem = new TileSystem(this.#player, this.#tilesManager)
  }

  #initializeCrystalSystem() {
    this.#crystalSystem = new CrystalSystem(
      this.#tilesManager,
      this.#tileSystem.tileOrangeCreator,
      this.#wallet!,
      this.#player,
    )
  }

  #initializeTowerSystem() {
    this.#towerSystem = new TowerSystem(this.#tilesManager, this.#enemySystem)
  }

  #makePathOrders() {
    const path = new Path(
      this.#tilesManager.tileStart!,
      this.#tilesManager.tileEnd!,
      this.#tilesManager.getAllPathTiles,
    )
    path.makeOrders()
    Path.orders = path.orders
    Path.speedFactors = path.speedFactors
    Path.jumps = path.jumps
    Path.teleports = path.teleports
  }
  #initializeEnemiesStartPosition() {
    const pathStartEnemiesPosition = PathStartEnemiesPosition.getInstance()
    pathStartEnemiesPosition.tileStart = this.#tilesManager.tileStart!

    this.#enemySystem.pathStartEnemiesPosition = pathStartEnemiesPosition.get()
  }

  #initializeAllSystems() {
    // the order is important
    this.#initializeEnemySystem()
    this.#initializeMagicSystem()
    this.#initializeHudSystem()
    this.#initializeTileSystem()
    this.#initializeCrystalSystem()
    this.#initializeTowerSystem()
  }

  #initializeControls() {
    this.#controls = new Controls(
      this.#stateManager,
      this.#hudSystem.hudButtonsMagics,
      this.#hudSystem.hudButtonsTowers,
      this.#buttonPause,
      this.#wallet!,
      this.#magicSystem.magicFireballInstancesManager,
      this.#magicSystem.magicIceballInstancesManager,
      this.#magicSystem.magicUFOInstancesManager,
      this.#enemySystem.pathStartEnemiesPosition,
      this.#influenceArea!,
      this.#gameSpeed,
    )
  }

  #configureHudSystem(levelMap: MapDataType) {
    this.#hudSystem.createHuds(this.#wallet!, levelMap)
    this.#hudSystem.setControls(this.#controls!)
  }

  // everything that lives longer than one level must start from scratch.
  // The systems (enemies, towers, HUD, magics...) are created again in loadLevel
  #resetLevelState() {
    this.#gameSpeed.reset()
    this.#buttonPause.uncheck()
    this.#player.reset()
    this.#tilesManager = new TilesManager()

    Enemy.resetCreationState()
    Missile.clearInstances()
    ExplosionEnemy.clearInstances()
    ExplosionMagicFireball.clearInstances()
    ExplosionMagicIceball.clearInstances()
    FlyIndicator.clearInstances()
  }

  loadLevel(levelId: number) {
    const levelMap = this.#levelsDataProvider.getById(levelId)
    this.#resetLevelState()
    // the order is important
    this.#initializeWallet(levelMap)
    this.#initializeAllSystems()

    this.#tileSystem.createTiles(levelMap)
    this.#makePathOrders()
    this.#initializeEnemiesStartPosition()

    this.#initializeControls()
    this.#configureHudSystem(levelMap)
    this.#validateSystems()
  }

  #drawExplosions() {
    ExplosionEnemy.removeDeadInstances()
    ExplosionMagicFireball.removeDeadInstances()
    ExplosionMagicIceball.removeDeadInstances()

    ExplosionEnemy.updateInstances()
    ExplosionMagicFireball.updateInstances()
    ExplosionMagicIceball.updateInstances()
  }

  #drawFlyIndicators() {
    FlyIndicator.removeDeadInstances()
    FlyIndicator.updateInstances()

    FlyIndicator.drawInstances()
  }

  #drawBackground() {
    P5.p5.background(COLOR.BACKGROUND)
    P5.p5.rectMode(P5.p5.CORNER)

    P5.p5.image(Images.backgroundImage, 0, PANEL_HEIGHT)
  }

  #updateWaveProgressBar() {
    this.#hudSystem!.progressBarTimerWave.update()
  }

  #updateEnemies() {
    this.#shouldInstantiateEnemies = false
    if (this.#hudSystem!.progressBarTimerWave.isFullOfProgress()) {
      this.#hudSystem!.progressBarTimerWave.reInitProgress()
      this.#player.increaseWave()
      this.#shouldInstantiateEnemies = true
    }

    if (this.#shouldInstantiateEnemies) {
      Enemy.allowCreateEnemies = true
    }
  }

  #updateBossProgressBar() {
    this.#hudSystem!.progressBarTimerBoss.update()
  }

  #updateBoss() {
    this.#shouldInstantiateBoss = false
    if (this.#hudSystem!.progressBarTimerBoss.isFullOfProgress()) {
      this.#hudSystem!.progressBarTimerBoss.reInitProgress()
      this.#shouldInstantiateBoss = true
    }

    if (this.#shouldInstantiateBoss) {
      this.#enemySystem!.instantiateEnemyBoss()
    }
  }

  update() {
    this.#enemySystem!.update()
    this.#controls!.mouseTileOrangeOver = this.#getMouseTileOrangeOver()

    this.#updateWaveProgressBar()
    this.#updateEnemies()

    this.#updateBossProgressBar()
    this.#updateBoss()

    this.#magicSystem!.update()
    Missile.updateInstances()

    this.#towerSystem!.updateTowersEnemyTarget()
    this.#towerSystem!.update()
    this.#crystalSystem!.update()
  }

  // one frame of the game: the updates depend on the game speed (S key)
  updateFrame() {
    this.#gameSpeed.runUpdates(
      () => this.update(),
      () => this.#stateManager.isPlaying(),
    )
  }

  #getMouseTileOrangeOver() {
    const result = this.#tilesManager.getAllOrangeTiles.find((orangeTile) =>
      orangeTile.isPositionInside(P5.p5.mouseX, P5.p5.mouseY),
    )

    return result ? result : null
  }

  mouseClicked() {
    if (this.#controls === null) {
      throw new Error('controls is null')
    }
    this.#controls.mouseClicked()
  }

  keyPressed(keyCode: number) {
    if (this.#controls === null) {
      throw new Error('controls is null')
    }
    this.#controls.keyPressed(keyCode)
  }

  draw() {
    this.#drawBackground()
    this.#tilesManager.drawAll()

    this.#towerSystem!.draw()
    this.#enemySystem!.draw()
    this.#magicSystem!.drawBalls()
    this.#hudSystem!.draw()
    this.#magicSystem!.drawUFOs()

    this.#drawExplosions()
    this.#drawFlyIndicators()

    Missile.removeDeadInstances()
    Missile.drawInstances()
  }
}
