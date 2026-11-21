import { EDITOR_TOOL, EditorTool } from './editorConstants'

// Colors of the buttons of the tools (red, green, blue)
export const EDITOR_TOOL_COLORS: Record<EditorTool, [number, number, number]> =
  {
    [EDITOR_TOOL.GROUND]: [230, 130, 20],
    [EDITOR_TOOL.PATH]: [176, 140, 90],
    [EDITOR_TOOL.STONE]: [70, 70, 70],
    [EDITOR_TOOL.ICE]: [0, 158, 158],
    [EDITOR_TOOL.START]: [40, 160, 60],
    [EDITOR_TOOL.END]: [200, 50, 50],
    [EDITOR_TOOL.CRYSTAL]: [90, 170, 230],
    [EDITOR_TOOL.JUMPER]: [200, 170, 30],
    [EDITOR_TOOL.TELEPORT_IN]: [150, 60, 230],
    [EDITOR_TOOL.TELEPORT_OUT]: [255, 150, 20],
  }
