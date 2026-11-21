import { describe, expect } from 'vitest'
import { CANVAS_SIZE } from '../../src/constants/canvas'
import { EDITOR_ACTION, EDITOR_TOOLS } from '../../src/editor/editorConstants'
import {
  BOARD_POSITION,
  getActionAtPosition,
  getActionButtons,
  getCellAtPosition,
  getCellPosition,
  getToolAtPosition,
  getToolButtons,
  MESSAGE_POSITION,
  TOOLBAR_HEIGHT,
} from '../../src/editor/EditorLayout'
import { Position } from '../../src/types/position'

const center = (position: Position, size: { w: number; h: number }) => ({
  x: position.x + size.w / 2,
  y: position.y + size.h / 2,
})

describe('getCellAtPosition', () => {
  test('the first tile of the board is the cell (0, 0)', () => {
    expect(getCellAtPosition({ x: 0, y: BOARD_POSITION.y })).toStrictEqual({
      column: 0,
      row: 0,
    })
  })

  test('the last pixel of the board is the cell (15, 9)', () => {
    const position = { x: CANVAS_SIZE.w - 1, y: BOARD_POSITION.y + 499 }

    expect(getCellAtPosition(position)).toStrictEqual({ column: 15, row: 9 })
  })

  test('the border between two columns belongs to the next column', () => {
    expect(getCellAtPosition({ x: 50, y: BOARD_POSITION.y })?.column).toBe(1)
    expect(getCellAtPosition({ x: 49, y: BOARD_POSITION.y })?.column).toBe(0)
  })

  test('the border between two rows belongs to the next row', () => {
    expect(getCellAtPosition({ x: 0, y: BOARD_POSITION.y + 50 })?.row).toBe(1)
  })

  test.each([
    ['the toolbar', { x: 100, y: BOARD_POSITION.y - 1 }],
    ['the left of the board', { x: -1, y: BOARD_POSITION.y + 10 }],
    ['the right of the board', { x: 800, y: BOARD_POSITION.y + 10 }],
    ['the bottom of the board', { x: 100, y: BOARD_POSITION.y + 500 }],
  ])('a position in %s is not a cell', (_name, position) => {
    expect(getCellAtPosition(position)).toBeNull()
  })
})

describe('getCellPosition', () => {
  test('it is the inverse of getCellAtPosition', () => {
    const cell = { column: 7, row: 3 }

    expect(getCellAtPosition(getCellPosition(cell))).toStrictEqual(cell)
  })

  test('the first cell is at the position of the board', () => {
    expect(getCellPosition({ column: 0, row: 0 })).toStrictEqual(BOARD_POSITION)
  })
})

describe('tool buttons', () => {
  const buttons = getToolButtons()

  test('there is a button for every tool', () => {
    expect(buttons.map((button) => button.tool)).toStrictEqual(
      EDITOR_TOOLS.map((info) => info.tool),
    )
  })

  test('the buttons are inside the toolbar', () => {
    const allInside = buttons.every(
      (button) =>
        button.position.x >= 0 &&
        button.position.y >= 0 &&
        button.position.y + button.size.h <= TOOLBAR_HEIGHT &&
        button.position.x + button.size.w <= MESSAGE_POSITION.x,
    )

    expect(allInside).toBeTruthy()
  })

  test('the buttons do not overlap', () => {
    const overlaps = buttons.some((a, i) =>
      buttons.some(
        (b, j) =>
          i < j &&
          a.position.x < b.position.x + b.size.w &&
          b.position.x < a.position.x + a.size.w &&
          a.position.y < b.position.y + b.size.h &&
          b.position.y < a.position.y + a.size.h,
      ),
    )

    expect(overlaps).toBeFalsy()
  })

  test.each(buttons.map((button) => [button.tool, button]))(
    'the center of the button of the tool %s gives that tool',
    (_tool, button) => {
      const { position, size, tool } = button as (typeof buttons)[number]

      expect(getToolAtPosition(center(position, size))).toBe(tool)
    },
  )

  test('a position that is not on a button gives no tool', () => {
    expect(getToolAtPosition({ x: 700, y: 70 })).toBeNull()
  })
})

describe('action buttons', () => {
  const buttons = getActionButtons()

  test('there is a button for every action', () => {
    expect(buttons.map((button) => button.action)).toStrictEqual(
      Object.values(EDITOR_ACTION),
    )
  })

  test('the buttons are inside the canvas and inside the toolbar', () => {
    const allInside = buttons.every(
      (button) =>
        button.position.x + button.size.w <= CANVAS_SIZE.w &&
        button.position.y + button.size.h <= TOOLBAR_HEIGHT,
    )

    expect(allInside).toBeTruthy()
  })

  test.each(buttons.map((button) => [button.action, button]))(
    'the center of the button of the action %s gives that action',
    (_action, button) => {
      const { position, size, action } = button as (typeof buttons)[number]

      expect(getActionAtPosition(center(position, size))).toBe(action)
    },
  )

  test('a position that is not on a button gives no action', () => {
    expect(getActionAtPosition({ x: 5, y: 5 })).toBeNull()
  })

  test('the action buttons do not overlap with the tool buttons', () => {
    const toolButtons = getToolButtons()
    const overlaps = buttons.some((action) =>
      toolButtons.some(
        (tool) =>
          action.position.x < tool.position.x + tool.size.w &&
          tool.position.x < action.position.x + action.size.w,
      ),
    )

    expect(overlaps).toBeFalsy()
  })
})
