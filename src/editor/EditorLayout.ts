import { TILE_CREATION_MARGIN_TOP, TILE_SIZE } from '../constants/tile'
import { Position } from '../types/position'
import { Size } from '../types/size'
import { PositionInsideRectangle } from '../utils/PositionInsideRectangle'
import {
  EDITOR_ACTION,
  EDITOR_PAGE,
  EDITOR_PAGE_TOOLS,
  EditorAction,
  EditorPage,
  EditorTool,
  EDITOR_TOOL,
  MAP_COLUMNS,
  MAP_ROWS,
} from './editorConstants'

export type Rect = { position: Position; size: Size }

// The toolbar is an image of 800 x 84 pixels (one for every page), like the panel of the game
export const PANEL_SIZE: Size = { w: 800, h: 84 }

// The first row of the map starts below the toolbar, like in the game
export const BOARD_POSITION: Position = {
  x: 0,
  y: TILE_SIZE + TILE_CREATION_MARGIN_TOP,
}

export type Cell = { column: number; row: number }

export type PanelElement =
  | { type: 'tool'; tool: EditorTool; zone: Rect; frame: Rect }
  | { type: 'action'; action: EditorAction; zone: Rect }
  | { type: 'page'; page: EditorPage; zone: Rect }

const rect = (x: number, y: number, w: number, h: number): Rect => ({
  position: { x, y },
  size: { w, h },
})

// Position of the square icon of every tool (frame) and the area where the mouse selects it (zone: it includes
// the label under the icon). The numbers were measured on the images of the panel
const TOOL_AREAS: Record<EditorTool, { frame: Rect; zone: Rect }> = {
  [EDITOR_TOOL.START]: {
    frame: rect(148, 7, 32, 32),
    zone: rect(142, 5, 43, 47),
  },
  [EDITOR_TOOL.END]: {
    frame: rect(216, 7, 33, 32),
    zone: rect(212, 5, 40, 47),
  },
  [EDITOR_TOOL.GROUND]: {
    frame: rect(303, 7, 32, 32),
    zone: rect(299, 5, 40, 47),
  },
  [EDITOR_TOOL.STONE]: {
    frame: rect(378, 7, 32, 32),
    zone: rect(372, 5, 44, 47),
  },
  [EDITOR_TOOL.PATH]: {
    frame: rect(471, 7, 32, 32),
    zone: rect(466, 5, 42, 47),
  },
  [EDITOR_TOOL.ICE]: {
    frame: rect(546, 7, 32, 32),
    zone: rect(540, 5, 44, 47),
  },
  [EDITOR_TOOL.CRYSTAL]: {
    frame: rect(147, 7, 32, 32),
    zone: rect(141, 5, 44, 47),
  },
  [EDITOR_TOOL.JUMPER]: {
    frame: rect(217, 7, 32, 32),
    zone: rect(212, 5, 42, 47),
  },
  [EDITOR_TOOL.TELEPORT_IN]: {
    frame: rect(303, 7, 32, 32),
    zone: rect(289, 5, 56, 47),
  },
  [EDITOR_TOOL.TELEPORT_OUT]: {
    frame: rect(379, 7, 32, 32),
    zone: rect(359, 5, 64, 47),
  },
}

// The same buttons are in the same place in both pages. The menu button is not in the images: it is drawn
// over the right end of the strip of the messages
const ACTION_ZONES: Record<EditorAction, Rect> = {
  [EDITOR_ACTION.TEST]: rect(62, 10, 46, 38),
  [EDITOR_ACTION.EXPORT]: rect(636, 10, 61, 38),
  [EDITOR_ACTION.CLEAR]: rect(731, 10, 52, 38),
  [EDITOR_ACTION.MENU]: rect(736, 60, 56, 18),
}

// The tabs "1" and "2" next to ELEMENTS PAGE
const PAGE_ZONES: Record<EditorPage, Rect> = {
  [EDITOR_PAGE.FIRST]: rect(112, 59, 28, 21),
  [EDITOR_PAGE.SECOND]: rect(141, 59, 29, 21),
}

// The strip where the messages are written (the beige bar of the images)
export const MESSAGE_AREA: Rect = rect(218, 60, 512, 18)

const positionInside = new PositionInsideRectangle()

const isInside = (position: Position, area: Rect) =>
  positionInside.isPositionInsideRectangle(position, area.position, area.size)

// The cell of the map under the position. The toolbar covers the first pixels of the board, so they are not a
// cell (null when the position is out of the map)
export const getCellAtPosition = (position: Position): Cell | null => {
  const column = Math.floor((position.x - BOARD_POSITION.x) / TILE_SIZE)
  const row = Math.floor((position.y - BOARD_POSITION.y) / TILE_SIZE)
  const isOnTheBoard =
    position.x >= BOARD_POSITION.x &&
    position.y >= PANEL_SIZE.h &&
    column < MAP_COLUMNS &&
    row < MAP_ROWS
  return isOnTheBoard ? { column, row } : null
}

export const getCellPosition = (cell: Cell): Position => ({
  x: BOARD_POSITION.x + cell.column * TILE_SIZE,
  y: BOARD_POSITION.y + cell.row * TILE_SIZE,
})

export const getToolArea = (tool: EditorTool) => TOOL_AREAS[tool]

export const getActionZone = (action: EditorAction) => ACTION_ZONES[action]

// All the elements that the mouse can use in a page of the toolbar
export const getPanelElements = (page: EditorPage): PanelElement[] => {
  const tools: PanelElement[] = EDITOR_PAGE_TOOLS[page].map((tool) => ({
    type: 'tool',
    tool,
    zone: TOOL_AREAS[tool].zone,
    frame: TOOL_AREAS[tool].frame,
  }))
  const actions: PanelElement[] = Object.values(EDITOR_ACTION).map(
    (action) => ({ type: 'action', action, zone: ACTION_ZONES[action] }),
  )
  const pages: PanelElement[] = Object.values(EDITOR_PAGE).map((tabPage) => ({
    type: 'page',
    page: tabPage,
    zone: PAGE_ZONES[tabPage],
  }))
  return [...tools, ...actions, ...pages]
}

export const getPanelElementAtPosition = (
  page: EditorPage,
  position: Position,
): PanelElement | null =>
  getPanelElements(page).find((element) => isInside(position, element.zone)) ??
  null
