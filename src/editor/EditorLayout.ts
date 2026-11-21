import { TILE_CREATION_MARGIN_TOP, TILE_SIZE } from '../constants/tile'
import { Position } from '../types/position'
import { Size } from '../types/size'
import { PositionInsideRectangle } from '../utils/PositionInsideRectangle'
import {
  EDITOR_ACTION,
  EDITOR_TOOLS,
  EditorAction,
  EditorTool,
  MAP_COLUMNS,
  MAP_ROWS,
} from './editorConstants'

// The first row of the map starts below the toolbar, like in the game
export const BOARD_POSITION: Position = {
  x: 0,
  y: TILE_SIZE + TILE_CREATION_MARGIN_TOP,
}

export const TOOLBAR_HEIGHT = BOARD_POSITION.y

export const TOOL_BUTTON_SIZE: Size = { w: 80, h: 30 }
const TOOL_BUTTONS_PER_ROW = 5
const TOOL_BUTTONS_ORIGIN: Position = { x: 6, y: 6 }
const TOOL_BUTTONS_GAP = 4

export const ACTION_BUTTON_SIZE: Size = { w: 70, h: 26 }
const ACTION_BUTTONS_ORIGIN: Position = { x: 450, y: 48 }
const ACTION_BUTTONS_GAP = 6

export const MESSAGE_POSITION: Position = { x: 450, y: 6 }
export const MESSAGE_SIZE: Size = { w: 340, h: 38 }

export type Cell = { column: number; row: number }

export type ToolButton = {
  tool: EditorTool
  label: string
  key: string
  position: Position
  size: Size
}

export type ActionButton = {
  action: EditorAction
  label: string
  position: Position
  size: Size
}

const positionInside = new PositionInsideRectangle()

// The cell of the map under the position (null when the position is out of the map)
export const getCellAtPosition = (position: Position): Cell | null => {
  const column = Math.floor((position.x - BOARD_POSITION.x) / TILE_SIZE)
  const row = Math.floor((position.y - BOARD_POSITION.y) / TILE_SIZE)
  const isInside =
    position.x >= BOARD_POSITION.x &&
    position.y >= BOARD_POSITION.y &&
    column < MAP_COLUMNS &&
    row < MAP_ROWS
  return isInside ? { column, row } : null
}

export const getCellPosition = (cell: Cell): Position => ({
  x: BOARD_POSITION.x + cell.column * TILE_SIZE,
  y: BOARD_POSITION.y + cell.row * TILE_SIZE,
})

export const getToolButtons = (): ToolButton[] =>
  EDITOR_TOOLS.map((info, index) => ({
    tool: info.tool,
    label: info.label,
    key: info.key,
    position: {
      x:
        TOOL_BUTTONS_ORIGIN.x +
        (index % TOOL_BUTTONS_PER_ROW) *
          (TOOL_BUTTON_SIZE.w + TOOL_BUTTONS_GAP),
      y:
        TOOL_BUTTONS_ORIGIN.y +
        Math.floor(index / TOOL_BUTTONS_PER_ROW) *
          (TOOL_BUTTON_SIZE.h + TOOL_BUTTONS_GAP),
    },
    size: TOOL_BUTTON_SIZE,
  }))

const ACTION_LABELS: Record<EditorAction, string> = {
  [EDITOR_ACTION.CLEAR]: 'Clear',
  [EDITOR_ACTION.EXPORT]: 'Export',
  [EDITOR_ACTION.MENU]: 'Menu',
}

export const getActionButtons = (): ActionButton[] =>
  Object.values(EDITOR_ACTION).map((action, index) => ({
    action,
    label: ACTION_LABELS[action],
    position: {
      x:
        ACTION_BUTTONS_ORIGIN.x +
        index * (ACTION_BUTTON_SIZE.w + ACTION_BUTTONS_GAP),
      y: ACTION_BUTTONS_ORIGIN.y,
    },
    size: ACTION_BUTTON_SIZE,
  }))

export const getToolAtPosition = (position: Position): EditorTool | null => {
  const button = getToolButtons().find((toolButton) =>
    positionInside.isPositionInsideRectangle(
      position,
      toolButton.position,
      toolButton.size,
    ),
  )
  return button ? button.tool : null
}

export const getActionAtPosition = (
  position: Position,
): EditorAction | null => {
  const button = getActionButtons().find((actionButton) =>
    positionInside.isPositionInsideRectangle(
      position,
      actionButton.position,
      actionButton.size,
    ),
  )
  return button ? button.action : null
}
