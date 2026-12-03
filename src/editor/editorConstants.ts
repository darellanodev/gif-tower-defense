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
    label: 'Gateway',
    key: '5',
    tooltip:
      "Gateway: place the enemies' gateway on the edges (click a corner again to turn it).",
  },
  {
    tool: EDITOR_TOOL.END,
    label: 'Goal',
    key: '6',
    tooltip:
      "Goal: place the enemies' goal on the edges (click a corner again to turn it).",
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
  TEST: 'test',
  EXPORT: 'export',
  CLEAR: 'clear',
  MENU: 'menu',
} as const

export type EditorAction = (typeof EDITOR_ACTION)[keyof typeof EDITOR_ACTION]

export const EDITOR_ACTION_TOOLTIP: Record<EditorAction, string> = {
  [EDITOR_ACTION.TEST]: 'Test: try the level (key T). It is not available yet.',
  [EDITOR_ACTION.EXPORT]:
    'Export: copy the code of the level to the clipboard (key E).',
  [EDITOR_ACTION.CLEAR]: 'Clear: remove everything from the map (key C).',
  [EDITOR_ACTION.MENU]: 'Menu: go back to the main menu (Esc key).',
}

// The toolbar has two pages of elements. The page is changed with the tabs or with the M key
export const EDITOR_PAGE = { FIRST: 0, SECOND: 1 } as const

export type EditorPage = (typeof EDITOR_PAGE)[keyof typeof EDITOR_PAGE]

export const EDITOR_PAGE_TOOLS: Record<EditorPage, EditorTool[]> = {
  [EDITOR_PAGE.FIRST]: [
    EDITOR_TOOL.START,
    EDITOR_TOOL.END,
    EDITOR_TOOL.GROUND,
    EDITOR_TOOL.STONE,
    EDITOR_TOOL.PATH,
    EDITOR_TOOL.ICE,
  ],
  [EDITOR_PAGE.SECOND]: [
    EDITOR_TOOL.CRYSTAL,
    EDITOR_TOOL.JUMPER,
    EDITOR_TOOL.TELEPORT_IN,
    EDITOR_TOOL.TELEPORT_OUT,
  ],
}

export const getPageOfTool = (tool: EditorTool): EditorPage =>
  EDITOR_PAGE_TOOLS[EDITOR_PAGE.FIRST].includes(tool)
    ? EDITOR_PAGE.FIRST
    : EDITOR_PAGE.SECOND

export const getOtherPage = (page: EditorPage): EditorPage =>
  page === EDITOR_PAGE.FIRST ? EDITOR_PAGE.SECOND : EDITOR_PAGE.FIRST
