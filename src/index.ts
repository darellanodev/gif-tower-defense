import p5 from 'p5'
import { Images } from './resources/Images'
import { P5 } from './utils/P5'
import { Game } from './Game'
import { StateManager } from './StateManager'
import { MenuMain } from './menus/MenuMain'
import { MenuSurvival } from './menus/MenuSurvival'
import { LevelsDataProvider } from './levels/LevelsDataProvider'
import { AllLevels } from './levels/levelsData/AllLevels'
import { ButtonsMiniMapsCreator } from './hud/buttons/ButtonsMiniMapsCreator'
import { NewsDataProvider } from './menus/news/NewsDataProvider'
import { NewsData } from './menus/news/NewsData'
import { Config } from './Config'
import { Editor } from './editor/Editor'
import { CANVAS_SIZE } from './constants/canvas'
let game: Game
let menuMain: MenuMain
let menuSurvival: MenuSurvival
let editor: Editor
let stateManager: StateManager
let levelsDataProvider: LevelsDataProvider
let buttonsMiniMapsCreator: ButtonsMiniMapsCreator
let newsDataProvider: NewsDataProvider

// ugly hack: remove the extra canvas created.
// p5 1.10.0 creates one canvas per instance (defaultCanvas0) and createCanvas
// reuses it, so a defaultCanvas1 can only come from a second p5 instance. With
// the current code index.ts creates a single instance (checked running it in
// jsdom: only defaultCanvas0 exists), so this may be dead code. To check it:
// remove it and look for a second canvas in `pnpm run dev` and in the build
window.addEventListener('load', () => {
  const defaultCanvas1 = document.getElementById('defaultCanvas1')
  if (defaultCanvas1) {
    defaultCanvas1.remove()
  }
})

function disableContextualMenu() {
  document.querySelectorAll<HTMLElement>('.p5Canvas').forEach((element) => {
    element.addEventListener('contextmenu', (e) => {
      e.preventDefault()
      _p5.mouseClicked()
    })
  })
}

const _p5 = new p5((p: p5) => {
  p.preload = function () {
    P5.init(p)
    Images.loadAll()
  }

  p.setup = function () {
    P5.p5.createCanvas(CANVAS_SIZE.w, CANVAS_SIZE.h)

    disableContextualMenu()

    newsDataProvider = NewsDataProvider.getInstance()
    newsDataProvider.initNewsItems(NewsData.data)

    levelsDataProvider = LevelsDataProvider.getInstance()
    levelsDataProvider.initLevels(AllLevels.data)

    buttonsMiniMapsCreator =
      ButtonsMiniMapsCreator.getInstance(levelsDataProvider)

    stateManager = StateManager.getInstance(StateManager.STATE_MENU_MAIN)
    game = Game.getInstance(Config.gameMode, stateManager, levelsDataProvider)
    menuMain = MenuMain.getInstance(
      stateManager,
      buttonsMiniMapsCreator,
      game,
      newsDataProvider,
    )
    menuSurvival = MenuSurvival.getInstance(
      stateManager,
      buttonsMiniMapsCreator,
      game,
      levelsDataProvider,
    )
    editor = Editor.getInstance(stateManager)
  }

  p.draw = function () {
    switch (stateManager.state) {
      case StateManager.STATE_PLAY_SURVIVAL_PAUSE:
      case StateManager.STATE_PLAY_SURVIVAL_CONFIRM_EXIT:
        game.draw()
        break
      case StateManager.STATE_PLAY_SURVIVAL:
        game.updateFrame()
        game.draw()
        break
      case StateManager.STATE_MENU_MAIN:
        menuMain.draw()
        break
      case StateManager.STATE_MENU_SURVIVAL:
        menuSurvival.draw()
        break
      case StateManager.STATE_EDITOR:
        editor.draw()
        break
      default:
        break
    }
  }

  p.keyPressed = function () {
    switch (stateManager.state) {
      case StateManager.STATE_PLAY_SURVIVAL:
        game.keyPressed(p.keyCode)
        break
      case StateManager.STATE_PLAY_SURVIVAL_PAUSE:
      case StateManager.STATE_PLAY_SURVIVAL_CONFIRM_EXIT:
      case StateManager.STATE_PLAY_SURVIVAL_GAME_OVER:
        game.keyPressed(p.keyCode)
        break
      case StateManager.STATE_MENU_SURVIVAL:
        menuSurvival.keyPressed(p.keyCode)
        break
      case StateManager.STATE_EDITOR:
        editor.keyPressed(p.keyCode)
        break
      default:
        break
    }
  }

  // the editor paints while the mouse is pressed and dragged
  p.mousePressed = function () {
    if (stateManager.state === StateManager.STATE_EDITOR) {
      editor.mousePressed()
    }
  }

  p.mouseDragged = function () {
    if (stateManager.state === StateManager.STATE_EDITOR) {
      editor.mouseDragged()
    }
  }

  p.mouseReleased = function () {
    if (stateManager.state === StateManager.STATE_EDITOR) {
      editor.mouseReleased()
    }
  }

  p.mouseClicked = function () {
    switch (stateManager.state) {
      case StateManager.STATE_PLAY_SURVIVAL_PAUSE:
        game.mouseClicked()
        break
      case StateManager.STATE_PLAY_SURVIVAL:
        game.mouseClicked()
        break
      case StateManager.STATE_MENU_MAIN:
        menuMain.mouseClicked()
        break
      case StateManager.STATE_MENU_SURVIVAL:
        menuSurvival.mouseClicked()
        break
      case StateManager.STATE_EDITOR:
        editor.mouseClicked()
        break
      default:
        break
    }
  }
})
