import { Position } from '../types/position'
import { TileOrange } from '../levels/tiles/TileOrange'
import { P5 } from '../utils/P5'
import { HudButtonsTowers } from '../hud/buttons/HudButtonsTowers'
import { HudButtonsMagics } from '../hud/buttons/HudButtonsMagics'
import { Wallet } from './Wallet'
import { InfluenceArea } from '../towers/InfluenceArea'
import { MagicInstancesManager } from '../magics/MagicInstancesManager'
import { TowerType } from '../types/towerType'
import { Images } from '../resources/Images'
import { Path } from '../levels/path/Path'
import { StateManager } from '../StateManager'
import { Button } from '../hud/buttons/Button'
import {
  KEY_1,
  KEY_2,
  KEY_3,
  KEY_P,
  KEY_S,
  KEY_ESC,
  KEY_N,
  KEY_Y,
} from '../constants/keyboard'
import { TOWER_ID } from '../constants/tower'
import { GameSpeed } from '../GameSpeed'
import { SpeedButton } from '../hud/buttons/SpeedButton'

export class Controls {
  #stateManager: StateManager
  #mouseTileOrangeOver: TileOrange | null = null
  #hudButtonsTowers: HudButtonsTowers
  #hudButtonsMagics: HudButtonsMagics
  #buttonPause: Button
  #wallet: Wallet

  #magicFireballInstancesManager: MagicInstancesManager
  #magicIceballInstancesManager: MagicInstancesManager
  #magicUFOInstancesManager: MagicInstancesManager
  #pathStartEnemiesPosition: Position
  #influenceArea: InfluenceArea
  #gameSpeed: GameSpeed

  constructor(
    stateManager: StateManager,
    hudButtonsMagics: HudButtonsMagics,
    hudButtonsTowers: HudButtonsTowers,
    buttonPause: Button,
    wallet: Wallet,
    magicFireballInstancesManager: MagicInstancesManager,
    magicIceballInstancesManager: MagicInstancesManager,
    magicUFOInstancesManager: MagicInstancesManager,
    pathStartEnemiesPosition: Position,
    influenceArea: InfluenceArea,
    gameSpeed: GameSpeed,
  ) {
    this.#stateManager = stateManager
    this.#hudButtonsMagics = hudButtonsMagics
    this.#hudButtonsTowers = hudButtonsTowers
    this.#buttonPause = buttonPause
    this.#wallet = wallet
    this.#magicFireballInstancesManager = magicFireballInstancesManager
    this.#magicIceballInstancesManager = magicIceballInstancesManager
    this.#magicUFOInstancesManager = magicUFOInstancesManager
    this.#pathStartEnemiesPosition = pathStartEnemiesPosition
    this.#influenceArea = influenceArea
    this.#gameSpeed = gameSpeed
  }

  // the menu has no text style of its own: restore the default one of p5
  #leaveLevel() {
    P5.p5.fill('black')
    P5.p5.noStroke()
    P5.p5.textSize(12)
    P5.p5.textAlign(P5.p5.LEFT, P5.p5.BASELINE)
    this.#stateManager.setMenuMain()
  }

  #answerExitQuestion(keyCode: number) {
    if (keyCode === KEY_Y) {
      this.#leaveLevel()
    } else if (keyCode === KEY_N || keyCode === KEY_ESC) {
      this.#stateManager.cancelExit()
    }
  }

  keyPressed(keyCode: number) {
    if (this.#stateManager.isConfirmingExit()) {
      this.#answerExitQuestion(keyCode)
      return
    }
    // there is nothing to lose after the game over: no question
    if (this.#stateManager.isGameOver()) {
      if (keyCode === KEY_ESC) {
        this.#leaveLevel()
      }
      return
    }
    if (keyCode === KEY_ESC) {
      this.#stateManager.askToExit()
      return
    }

    switch (keyCode) {
      case KEY_1:
        this.#hudButtonsTowers.selectTower(TOWER_ID.GREEN)
        break
      case KEY_2:
        this.#hudButtonsTowers.selectTower(TOWER_ID.RED)
        break
      case KEY_3:
        this.#hudButtonsTowers.selectTower(TOWER_ID.YELLOW)
        break
      case KEY_P:
        this.#togglePause()
        break
      case KEY_S:
        this.#gameSpeed.next()
        break
    }
  }

  #togglePause() {
    if (this.#stateManager.isPaused()) {
      this.#stateManager.setPlay()
      this.#buttonPause.uncheck()
      return
    }
    this.#buttonPause.check()
    this.#stateManager.setPause()
  }

  get mouseTileOrangeOver(): TileOrange | null {
    return this.#mouseTileOrangeOver
  }

  set mouseTileOrangeOver(tileOrange: TileOrange | null) {
    this.#mouseTileOrangeOver = tileOrange
  }

  #handlePauseButton() {
    if (this.#buttonPause.isMouseInside(this.#getMousePosition())) {
      this.#togglePause()
    }
  }

  #getMousePosition() {
    return { x: P5.p5.mouseX, y: P5.p5.mouseY }
  }

  #handleTowersButtons() {
    if (
      this.#hudButtonsTowers.isInsideTowersButtonsBar(this.#getMousePosition())
    ) {
      this.#hudButtonsTowers.handleTowerButtons(this.#getMousePosition())
    }
  }

  #handleOrangeTileButton() {
    if (this.mouseTileOrangeOver !== null) {
      this.clickOrangeTile(this.mouseTileOrangeOver)
    }
  }

  #handleMagicsButtons() {
    if (
      this.#hudButtonsMagics.isInsideMagicsButtonsBar(this.#getMousePosition())
    ) {
      this.#hudButtonsMagics.handleMagicButtons(
        this.#getMousePosition(),
        Images.magicIceballImage,
        Images.magicFireballImage,
        Images.magicUFOImages,
        this.#pathStartEnemiesPosition,
        Path.orders,
        this.#magicFireballInstancesManager,
        this.#magicIceballInstancesManager,
        this.#magicUFOInstancesManager,
      )
    }
  }

  mouseClicked() {
    if (this.#stateManager.isPaused()) {
      this.#handlePauseButton()
      return
    }

    if (SpeedButton.contains(this.#getMousePosition())) {
      if (P5.p5.mouseButton === P5.p5.LEFT) {
        this.#gameSpeed.next()
      }
      return
    }

    this.#handlePauseButton()
    this.#handleTowersButtons()
    this.#handleOrangeTileButton()
    this.#handleMagicsButtons()
  }

  #sellTowerIfRightClickOnTower(tower: TowerType | null) {
    if (P5.p5.mouseButton === P5.p5.RIGHT && tower) {
      this.#wallet.sellTower(tower)
    }
  }

  clickOrangeTile(mouseTileOrangeOver: TileOrange) {
    const tower = mouseTileOrangeOver.getTower()

    this.#sellTowerIfRightClickOnTower(tower)

    if (P5.p5.mouseButton !== P5.p5.LEFT) {
      return
    }

    if (tower) {
      this.#wallet.upgradeTower(tower)
      return
    }

    this.#wallet.buyTower(
      mouseTileOrangeOver,
      this.#hudButtonsTowers.getSelectedTower(),
    )
  }

  drawInfluenceAreaWhenTowerExists(tower: TowerType | null) {
    if (!tower) {
      return
    }
    if (tower.isMaxUpgraded) {
      this.#influenceArea.drawTowerInfluenceArea(tower, false)
      return
    }
    const canUpgrade = this.#wallet.hasMoneyToUpgradeTower(
      tower.type,
      tower.upgradeLevel + 1,
    )
    this.#influenceArea.drawTowerInfluenceArea(tower, canUpgrade)
  }

  drawInfluenceAreaWhenTowerNotExists(position: Position | undefined) {
    if (!position) {
      return
    }
    const towerSelected = this.#hudButtonsTowers.getSelectedTower()

    this.#influenceArea.drawNoTowerInfluenceArea(
      position,
      towerSelected,
      this.#wallet.haveMoneyToBuyNewTower(towerSelected),
    )
  }

  drawHudBackgroundWhenTowerExists(tower: TowerType | null) {
    if (!tower) {
      return
    }

    this.#hudButtonsTowers.viewSellProfit(tower)

    if (tower.isMaxUpgraded) {
      return
    }

    const canUpgrade = this.#wallet.hasMoneyToUpgradeTower(
      tower.type,
      tower.upgradeLevel + 1,
    )
    this.#hudButtonsTowers.viewUpgradeCost(tower, canUpgrade)
  }

  drawHudBackgroundWhenTowerNotExists() {
    //TODO
  }
}
