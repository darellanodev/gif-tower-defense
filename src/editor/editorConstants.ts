export const MAP_ROWS = 10
export const MAP_COLUMNS = 16

export const EDITOR_TOOL = {
  GROUND: 'ground',
  PATH: 'path',
  STONE: 'stone',
  ICE: 'ice',
  START: 'start',
  END: 'end',
  CRYSTAL: 'crystal',
  JUMPER: 'jumper',
  TELEPORT_IN: 'teleportIn',
  TELEPORT_OUT: 'teleportOut',
} as const

export type EditorTool = (typeof EDITOR_TOOL)[keyof typeof EDITOR_TOOL]

export type EditorToolInfo = {
  tool: EditorTool
  label: string
  // legacy editor key (the key of the number row)
  key: string
  tooltip: string
}

// The order is the order of the buttons. Keys and tooltips come from the legacy editor
export const EDITOR_TOOLS: EditorToolInfo[] = [
  {
    tool: EDITOR_TOOL.GROUND,
    label: 'Ground',
    key: '0',
    tooltip: 'Ground: on the ground the player can place towers.',
  },
  {
    tool: EDITOR_TOOL.PATH,
    label: 'Path',
    key: '1',
    tooltip: 'Path: along the path the enemies reach the goal.',
  },
  {
    tool: EDITOR_TOOL.STONE,
    label: 'Stone',
    key: '9',
    tooltip: 'Stone: on the stone the player can not place towers.',
  },
  {
    tool: EDITOR_TOOL.ICE,
    label: 'Ice',
    key: '2',
    tooltip: 'Ice Path: the ice path increases the speed of the enemies.',
  },
  {
    tool: EDITOR_TOOL.START,
    label: 'Start',
    key: '5',
    tooltip:
      "Start: place the enemies' start on the edges. Click again on a corner to change the direction.",
  },
  {
    tool: EDITOR_TOOL.END,
    label: 'Goal',
    key: '6',
    tooltip:
      "Goal: place the enemies' goal on the edges. Click again on a corner to change the direction.",
  },
  {
    tool: EDITOR_TOOL.CRYSTAL,
    label: 'Crystal',
    key: '3',
    tooltip: 'Crystals: the laser towers can destroy them and win money.',
  },
  {
    tool: EDITOR_TOOL.JUMPER,
    label: 'Jumper',
    key: '4',
    tooltip:
      'Jumpers: make the enemies jump. Click again to change the jump distance.',
  },
  {
    tool: EDITOR_TOOL.TELEPORT_IN,
    label: 'Tele in',
    key: '7',
    tooltip: 'Teleport in: enemies go to the teleport out.',
  },
  {
    tool: EDITOR_TOOL.TELEPORT_OUT,
    label: 'Tele out',
    key: '8',
    tooltip: 'Teleport out: enemies go out from the teleport in.',
  },
]

// Only these tools paint while the mouse is dragged: the others change the map only with a click
export const DRAG_TOOLS: EditorTool[] = [
  EDITOR_TOOL.GROUND,
  EDITOR_TOOL.PATH,
  EDITOR_TOOL.STONE,
  EDITOR_TOOL.ICE,
  EDITOR_TOOL.CRYSTAL,
]

export const EDITOR_ACTION = {
  CLEAR: 'clear',
  EXPORT: 'export',
  MENU: 'menu',
} as const

export type EditorAction = (typeof EDITOR_ACTION)[keyof typeof EDITOR_ACTION]
