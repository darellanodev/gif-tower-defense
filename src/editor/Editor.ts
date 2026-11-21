import { CANVAS_SIZE } from '../constants/canvas'
import { COLOR } from '../constants/color'
import { PANEL_HEIGHT } from '../constants/panel'
import { TILE_SIZE } from '../constants/tile'
import { TextProperties } from '../hud/TextProperties'
import { TilesManager } from '../levels/tiles/TilesManager'
import { createTilesManagerFromMap } from '../levels/tiles/TilesManagerFromMap'
import { Images } from '../resources/Images'
import { StateManager } from '../StateManager'
import { Position } from '../types/position'
import { P5 } from '../utils/P5'
import { EDITOR_TOOL_COLORS } from './editorColors'
import {
  DRAG_TOOLS,
  EDITOR_ACTION,
  EDITOR_TOOL,
  EDITOR_TOOLS,
  EditorAction,
  EditorTool,
  MAP_COLUMNS,
  MAP_ROWS,
} from './editorConstants'
import { EditorMap } from './EditorMap'
import { getCommandForKey } from './EditorKeys'
import {
  ACTION_BUTTON_SIZE,
  BOARD_POSITION,
  Cell,
  getActionAtPosition,
  getActionButtons,
  getCellAtPosition,
  getCellPosition,
  getToolAtPosition,
  getToolButtons,
  MESSAGE_POSITION,
  MESSAGE_SIZE,
  TOOL_BUTTON_SIZE,
  TOOLBAR_HEIGHT,
} from './EditorLayout'
import {
  EDITOR_PROBLEM_TEXT,
  EditorProblem,
  validateMap,
} from './EditorValidation'
import { formatLevelAsCode } from './LevelCode'

const VALID_LEVEL_TEXT = 'The level is valid: the enemies can reach the goal.'

// The level editor. The rules (EditorMap), the checks (validateMap) and the geometry (EditorLayout) are pure and
// tested; this class only reads the mouse and the keyboard and draws with p5
export class Editor {
  static #instance: Editor | null = null
  #stateManager: StateManager
  #map: EditorMap = new EditorMap()
  #tool: EditorTool = EDITOR_TOOL.PATH
  #tilesManager: TilesManager | null = null
  #problems: EditorProblem[] = []
  #message: string | null = null
  #lastPaintedCell: Cell | null = null
  #isDirty: boolean = true
  #textProperties: TextProperties = new TextProperties()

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
    const action = getActionAtPosition(this.#getMousePosition())
    if (action !== null) {
      this.#handleAction(action)
    }
  }

  mousePressed() {
    const position = this.#getMousePosition()

    if (getActionAtPosition(position) !== null) {
      return
    }

    const tool = getToolAtPosition(position)
    if (tool !== null) {
      this.#tool = tool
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
    if (command.type === 'tool') {
      this.#tool = command.tool
      return
    }
    this.#handleAction(command.action)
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
    this.#drawToolbar()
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

  #drawToolbar() {
    const p5 = P5.p5
    p5.push()
    p5.noStroke()
    p5.fill(35, 38, 48)
    p5.rect(0, 0, CANVAS_SIZE.w, TOOLBAR_HEIGHT)
    p5.pop()

    const mouse = this.#getMousePosition()
    const hoveredTool = getToolAtPosition(mouse)

    this.#drawToolButtons(mouse)
    this.#drawActionButtons(mouse)
    this.#drawMessage(hoveredTool)
  }

  #drawToolButtons(mouse: Position) {
    const p5 = P5.p5
    getToolButtons().forEach((button) => {
      const isSelected = button.tool === this.#tool
      const isHovered = getToolAtPosition(mouse) === button.tool
      const color = EDITOR_TOOL_COLORS[button.tool]

      p5.push()
      if (isSelected) {
        p5.stroke(255, 230, 0)
        p5.strokeWeight(3)
      } else {
        p5.stroke(0)
        p5.strokeWeight(1)
      }
      p5.fill(color[0], color[1], color[2], isHovered ? 255 : 210)
      p5.rect(
        button.position.x,
        button.position.y,
        TOOL_BUTTON_SIZE.w,
        TOOL_BUTTON_SIZE.h,
        4,
      )
      this.#textProperties.setForHudData()
      p5.textAlign(p5.CENTER, p5.CENTER)
      p5.text(
        `${button.key} ${button.label}`,
        button.position.x + TOOL_BUTTON_SIZE.w / 2,
        button.position.y + TOOL_BUTTON_SIZE.h / 2,
      )
      p5.pop()
    })
  }

  #drawActionButtons(mouse: Position) {
    const p5 = P5.p5
    getActionButtons().forEach((button) => {
      const isHovered = getActionAtPosition(mouse) === button.action

      p5.push()
      p5.stroke(0)
      p5.strokeWeight(1)
      p5.fill(isHovered ? 120 : 85)
      p5.rect(
        button.position.x,
        button.position.y,
        ACTION_BUTTON_SIZE.w,
        ACTION_BUTTON_SIZE.h,
        4,
      )
      this.#textProperties.setForHudData()
      p5.textAlign(p5.CENTER, p5.CENTER)
      p5.text(
        button.label,
        button.position.x + ACTION_BUTTON_SIZE.w / 2,
        button.position.y + ACTION_BUTTON_SIZE.h / 2,
      )
      p5.pop()
    })
  }

  // the tooltip of the tool under the mouse, or the last message, or the first problem of the map
  #drawMessage(hoveredTool: EditorTool | null) {
    const p5 = P5.p5
    p5.push()
    this.#textProperties.setForHudData()
    p5.textAlign(p5.LEFT, p5.TOP)
    p5.text(
      this.#getMessageText(hoveredTool),
      MESSAGE_POSITION.x,
      MESSAGE_POSITION.y,
      MESSAGE_SIZE.w,
      MESSAGE_SIZE.h,
    )
    p5.pop()
  }

  #getMessageText(hoveredTool: EditorTool | null): string {
    if (hoveredTool !== null) {
      const info = EDITOR_TOOLS.find(
        (toolInfo) => toolInfo.tool === hoveredTool,
      )
      return info ? info.tooltip : ''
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
