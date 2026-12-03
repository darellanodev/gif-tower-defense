import { CANVAS_SIZE } from '../constants/canvas'
import { COLOR } from '../constants/color'
import { PANEL_HEIGHT } from '../constants/panel'
import { TILE_SIZE } from '../constants/tile'
import { TilesManager } from '../levels/tiles/TilesManager'
import { createTilesManagerFromMap } from '../levels/tiles/TilesManagerFromMap'
import { Images } from '../resources/Images'
import { StateManager } from '../StateManager'
import { Position } from '../types/position'
import { P5 } from '../utils/P5'
import {
  DRAG_TOOLS,
  EDITOR_ACTION,
  EDITOR_ACTION_TOOLTIP,
  EDITOR_PAGE,
  EDITOR_TOOL,
  EDITOR_TOOLS,
  EditorAction,
  EditorPage,
  EditorTool,
  getOtherPage,
  getPageOfTool,
  MAP_COLUMNS,
  MAP_ROWS,
} from './editorConstants'
import { EditorMap } from './EditorMap'
import { getCommandForKey } from './EditorKeys'
import {
  BOARD_POSITION,
  Cell,
  getCellAtPosition,
  getActionZone,
  getCellPosition,
  getPanelElementAtPosition,
  getToolArea,
  MESSAGE_AREA,
  PanelElement,
} from './EditorLayout'
import {
  EDITOR_PROBLEM_TEXT,
  EditorProblem,
  validateMap,
} from './EditorValidation'
import { formatLevelAsCode } from './LevelCode'

const VALID_LEVEL_TEXT = 'The level is valid: the enemies can reach the goal.'
const TEST_NOT_AVAILABLE_TEXT = 'Test play is not available yet.'

// The level editor. The rules (EditorMap), the checks (validateMap) and the geometry (EditorLayout) are pure and
// tested; this class only reads the mouse and the keyboard and draws with p5
export class Editor {
  static #instance: Editor | null = null
  #stateManager: StateManager
  #map: EditorMap = new EditorMap()
  #tool: EditorTool = EDITOR_TOOL.PATH
  #page: EditorPage = EDITOR_PAGE.FIRST
  #tilesManager: TilesManager | null = null
  #problems: EditorProblem[] = []
  #message: string | null = null
  #lastPaintedCell: Cell | null = null
  #isDirty: boolean = true

  constructor(stateManager: StateManager) {
    if (Editor.#instance !== null) {
      throw new Error(
        'Editor is a singleton class, use getInstance to get the instance',
      )
    }
    this.#stateManager = stateManager

    // assign the singleton instance
    Editor.#instance = this
  }

  static getInstance(stateManager: StateManager) {
    if (Editor.#instance === null) {
      Editor.#instance = new Editor(stateManager)
    }
    return Editor.#instance
  }

  // ----------------------------------------------------------------- input
  // The buttons of the actions are used when the click is over (mouseClicked is the last event of a click), so
  // the click that goes back to the menu is not received again by the menu
  mouseClicked() {
    if (P5.p5.mouseButton !== P5.p5.LEFT) {
      return
    }
    const element = this.#getElementAtMouse()
    if (element !== null && element.type === 'action') {
      this.#handleAction(element.action)
    }
  }

  mousePressed() {
    const position = this.#getMousePosition()
    const element = this.#getElementAtMouse()

    if (element !== null) {
      this.#useElement(element)
      return
    }

    const cell = getCellAtPosition(position)
    if (cell !== null) {
      this.#paintCell(cell, this.#getPaintingTool())
      this.#lastPaintedCell = cell
    }
  }

  mouseDragged() {
    const cell = getCellAtPosition(this.#getMousePosition())
    const tool = this.#getPaintingTool()
    if (cell === null || !DRAG_TOOLS.includes(tool)) {
      return
    }
    const isSameCell =
      this.#lastPaintedCell !== null &&
      this.#lastPaintedCell.column === cell.column &&
      this.#lastPaintedCell.row === cell.row
    if (isSameCell) {
      return
    }
    this.#paintCell(cell, tool)
    this.#lastPaintedCell = cell
  }

  mouseReleased() {
    this.#lastPaintedCell = null
  }

  keyPressed(keyCode: number) {
    const command = getCommandForKey(keyCode)
    if (command === null) {
      return
    }
    switch (command.type) {
      case 'tool':
        this.#selectTool(command.tool)
        break
      case 'togglePage':
        this.#page = getOtherPage(this.#page)
        break
      case 'action':
        this.#handleAction(command.action)
        break
    }
  }

  // the tools and the tabs are used when the mouse is pressed; the actions when the click is over
  #useElement(element: PanelElement) {
    if (element.type === 'tool') {
      this.#selectTool(element.tool)
    } else if (element.type === 'page') {
      this.#page = element.page
    }
  }

  // a tool that is selected with its key is shown: the toolbar goes to its page
  #selectTool(tool: EditorTool) {
    this.#tool = tool
    this.#page = getPageOfTool(tool)
  }

  #getElementAtMouse(): PanelElement | null {
    return getPanelElementAtPosition(this.#page, this.#getMousePosition())
  }

  #getMousePosition(): Position {
    return { x: P5.p5.mouseX, y: P5.p5.mouseY }
  }

  // the right button erases
  #getPaintingTool(): EditorTool {
    return P5.p5.mouseButton === P5.p5.RIGHT ? EDITOR_TOOL.GROUND : this.#tool
  }

  #paintCell(cell: Cell, tool: EditorTool) {
    if (this.#map.paint(cell.column, cell.row, tool)) {
      this.#isDirty = true
      this.#message = null
    }
  }

  #handleAction(action: EditorAction) {
    switch (action) {
      case EDITOR_ACTION.CLEAR:
        this.#map.clear()
        this.#isDirty = true
        this.#message = null
        break
      case EDITOR_ACTION.EXPORT:
        this.#exportLevel()
        break
      case EDITOR_ACTION.TEST:
        this.#message = TEST_NOT_AVAILABLE_TEXT
        break
      case EDITOR_ACTION.MENU:
        this.#stateManager.setMenuMain()
        break
    }
  }

  // copies the level to the clipboard, in the format of the entries of AllLevels.ts
  #exportLevel() {
    const code = formatLevelAsCode(this.#map.toMapData())
    const warning =
      this.#problems.length > 0 ? ' Warning: the level has problems.' : ''

    if (!navigator.clipboard) {
      console.log(code)
      this.#message = `The clipboard is not available: the code is in the console.${warning}`
      return
    }
    navigator.clipboard
      .writeText(code)
      .then(() => {
        this.#message = `Level code copied to the clipboard.${warning}`
      })
      .catch(() => {
        console.log(code)
        this.#message = `Could not copy: the code is in the console.${warning}`
      })
  }

  // the map is checked and its tiles are created only when it changes
  #refreshIfNeeded() {
    if (!this.#isDirty) {
      return
    }
    const mapData = this.#map.toMapData()
    this.#tilesManager = createTilesManagerFromMap(mapData)
    this.#problems = validateMap(mapData)
    this.#isDirty = false
  }

  // ----------------------------------------------------------------- drawing
  draw() {
    this.#refreshIfNeeded()

    P5.p5.background(COLOR.BACKGROUND)
    P5.p5.rectMode(P5.p5.CORNER)
    P5.p5.image(Images.backgroundImage, 0, PANEL_HEIGHT)
    this.#tilesManager?.drawAll()

    this.#drawGrid()
    this.#drawHoveredCell()
    this.#drawPanel()
  }

  #drawGrid() {
    const p5 = P5.p5
    p5.push()
    p5.stroke(0, 0, 0, 60)
    p5.strokeWeight(1)
    const bottom = BOARD_POSITION.y + MAP_ROWS * TILE_SIZE
    for (let column = 0; column <= MAP_COLUMNS; column++) {
      const x = BOARD_POSITION.x + column * TILE_SIZE
      p5.line(x, BOARD_POSITION.y, x, bottom)
    }
    for (let row = 0; row <= MAP_ROWS; row++) {
      const y = BOARD_POSITION.y + row * TILE_SIZE
      p5.line(BOARD_POSITION.x, y, CANVAS_SIZE.w, y)
    }
    p5.pop()
  }

  #drawHoveredCell() {
    const cell = getCellAtPosition(this.#getMousePosition())
    if (cell === null) {
      return
    }
    const position = getCellPosition(cell)
    const p5 = P5.p5
    p5.push()
    p5.noFill()
    p5.stroke(255, 230, 0)
    p5.strokeWeight(3)
    p5.rect(position.x, position.y, TILE_SIZE, TILE_SIZE)
    p5.pop()
  }

  // The panel is an image (one for every page). Over it: the frame of the selected tool, the element under the
  // mouse, the strip of the messages and the menu button
  #drawPanel() {
    const p5 = P5.p5
    p5.image(Images.editorPanelImages[this.#page], 0, 0)

    const hovered = this.#getElementAtMouse()
    this.#drawSelectedToolFrame()
    this.#drawHoveredElement(hovered)
    this.#drawMenuButton(hovered)
    this.#drawMessage(hovered)
  }

  #drawSelectedToolFrame() {
    if (getPageOfTool(this.#tool) !== this.#page) {
      return
    }
    const frame = getToolArea(this.#tool).frame
    const p5 = P5.p5
    p5.push()
    p5.noFill()
    p5.stroke(255, 230, 0)
    p5.strokeWeight(2)
    p5.rect(
      frame.position.x - 2,
      frame.position.y - 2,
      frame.size.w + 4,
      frame.size.h + 4,
    )
    p5.pop()
  }

  #drawHoveredElement(hovered: PanelElement | null) {
    if (hovered === null || hovered.type === 'page') {
      return
    }
    const p5 = P5.p5
    p5.push()
    p5.noStroke()
    p5.fill(255, 255, 255, 45)
    p5.rect(
      hovered.zone.position.x,
      hovered.zone.position.y,
      hovered.zone.size.w,
      hovered.zone.size.h,
    )
    p5.pop()
  }

  #drawMenuButton(hovered: PanelElement | null) {
    const zone = getActionZone(EDITOR_ACTION.MENU)
    const isHovered =
      hovered !== null &&
      hovered.type === 'action' &&
      hovered.action === EDITOR_ACTION.MENU
    const p5 = P5.p5
    p5.push()
    p5.stroke(60, 30, 0)
    p5.strokeWeight(1)
    p5.fill(isHovered ? 200 : 150, isHovered ? 100 : 70, 0)
    p5.rect(zone.position.x, zone.position.y, zone.size.w, zone.size.h, 3)
    p5.noStroke()
    p5.fill(255)
    p5.textSize(11)
    p5.textAlign(p5.CENTER, p5.CENTER)
    p5.text(
      'MENU',
      zone.position.x + zone.size.w / 2,
      zone.position.y + zone.size.h / 2,
    )
    p5.pop()
  }

  // the text of the element under the mouse, or the last message, or the first problem of the map
  #drawMessage(hovered: PanelElement | null) {
    const p5 = P5.p5
    p5.push()
    p5.noStroke()
    p5.fill(70, 45, 10)
    p5.textSize(11)
    p5.textAlign(p5.LEFT, p5.CENTER)
    p5.text(
      this.#getMessageText(hovered),
      MESSAGE_AREA.position.x,
      MESSAGE_AREA.position.y,
      MESSAGE_AREA.size.w,
      MESSAGE_AREA.size.h,
    )
    p5.pop()
  }

  #getMessageText(hovered: PanelElement | null): string {
    if (hovered !== null) {
      if (hovered.type === 'tool') {
        const info = EDITOR_TOOLS.find(
          (toolInfo) => toolInfo.tool === hovered.tool,
        )
        return info ? info.tooltip : ''
      }
      if (hovered.type === 'action') {
        return EDITOR_ACTION_TOOLTIP[hovered.action]
      }
      return `Elements page ${hovered.page + 1} (key M changes the page).`
    }
    if (this.#message !== null) {
      return this.#message
    }
    if (this.#problems.length > 0) {
      return EDITOR_PROBLEM_TEXT[this.#problems[0]]
    }
    return VALID_LEVEL_TEXT
  }
}
