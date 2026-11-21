import { createPathFromMap } from '../levels/path/PathFromMap'
import { MapDataType } from '../types/mapDataType'

export const EDITOR_PROBLEM = {
  NO_START: 'noStart',
  NO_END: 'noEnd',
  TELEPORT_IN_WITHOUT_OUT: 'teleportInWithoutOut',
  TELEPORT_OUT_WITHOUT_IN: 'teleportOutWithoutIn',
  END_NOT_REACHED: 'endNotReached',
} as const

export type EditorProblem = (typeof EDITOR_PROBLEM)[keyof typeof EDITOR_PROBLEM]

export const EDITOR_PROBLEM_TEXT: Record<EditorProblem, string> = {
  [EDITOR_PROBLEM.NO_START]: 'There is no start tile: place it on an edge.',
  [EDITOR_PROBLEM.NO_END]: 'There is no goal tile: place it on an edge.',
  [EDITOR_PROBLEM.TELEPORT_IN_WITHOUT_OUT]:
    'The teleport in needs a teleport out.',
  [EDITOR_PROBLEM.TELEPORT_OUT_WITHOUT_IN]:
    'The teleport out needs a teleport in.',
  [EDITOR_PROBLEM.END_NOT_REACHED]:
    'The enemies can not reach the goal: check the path.',
}

const countSymbol = (rowsMap: string[], symbol: string) =>
  rowsMap.join('').split(symbol).length - 1

// Checks a map with the same rules than the game: the enemies must be able to reach the goal tile
export const validateMap = (map: MapDataType): EditorProblem[] => {
  const problems: EditorProblem[] = []

  if (countSymbol(map.rowsMap, 'x') === 0) {
    problems.push(EDITOR_PROBLEM.NO_START)
  }
  if (countSymbol(map.rowsMap, 'y') === 0) {
    problems.push(EDITOR_PROBLEM.NO_END)
  }

  const teleportsIn = countSymbol(map.rowsMap, 'p')
  const teleportsOut = countSymbol(map.rowsMap, 'q')
  if (teleportsIn > 0 && teleportsOut === 0) {
    problems.push(EDITOR_PROBLEM.TELEPORT_IN_WITHOUT_OUT)
  }
  if (teleportsOut > 0 && teleportsIn === 0) {
    problems.push(EDITOR_PROBLEM.TELEPORT_OUT_WITHOUT_IN)
  }

  const path = createPathFromMap(map)
  if (path !== null) {
    path.makeOrders()
    if (!path.endReached) {
      problems.push(EDITOR_PROBLEM.END_NOT_REACHED)
    }
  }

  return problems
}
