import {
  EDITOR_ACTION,
  EDITOR_TOOLS,
  EditorAction,
  EditorTool,
} from './editorConstants'

export const KEY_ESCAPE = 27
const KEY_C = 67
const KEY_E = 69
const KEY_NUMPAD_0 = 96
const KEY_NUMPAD_9 = 105
const KEY_0 = 48

export type EditorCommand =
  | { type: 'tool'; tool: EditorTool }
  | { type: 'action'; action: EditorAction }

// The keys of the legacy editor: the number keys select the tools (see EDITOR_TOOLS), C clears the map and E
// exports it. Escape goes back to the menu
export const getCommandForKey = (keyCode: number): EditorCommand | null => {
  if (keyCode === KEY_ESCAPE) {
    return { type: 'action', action: EDITOR_ACTION.MENU }
  }
  if (keyCode === KEY_C) {
    return { type: 'action', action: EDITOR_ACTION.CLEAR }
  }
  if (keyCode === KEY_E) {
    return { type: 'action', action: EDITOR_ACTION.EXPORT }
  }

  // the number keys of the keyboard and of the numeric keypad
  const isNumpad = keyCode >= KEY_NUMPAD_0 && keyCode <= KEY_NUMPAD_9
  const digitCode = isNumpad ? keyCode - KEY_NUMPAD_0 + KEY_0 : keyCode
  const key = String.fromCharCode(digitCode)
  const toolInfo = EDITOR_TOOLS.find((info) => info.key === key)
  return toolInfo ? { type: 'tool', tool: toolInfo.tool } : null
}
