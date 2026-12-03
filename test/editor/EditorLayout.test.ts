import { readFileSync } from 'fs'
import { describe, expect } from 'vitest'
import { CANVAS_SIZE } from '../../src/constants/canvas'
import { TILE_SIZE } from '../../src/constants/tile'
import {
  EDITOR_ACTION,
  EDITOR_PAGE,
  EDITOR_PAGE_TOOLS,
  EDITOR_TOOLS,
  EditorPage,
} from '../../src/editor/editorConstants'
import {
  BOARD_POSITION,
  getActionZone,
  getCellAtPosition,
  getCellPosition,
  getPanelElementAtPosition,
  getPanelElements,
  getToolArea,
  MESSAGE_AREA,
  PANEL_SIZE,
  Rect,
} from '../../src/editor/EditorLayout'
import { Position } from '../../src/types/position'

const pages: EditorPage[] = [EDITOR_PAGE.FIRST, EDITOR_PAGE.SECOND]

const center = (area: Rect): Position => ({
  x: area.position.x + area.size.w / 2,
  y: area.position.y + area.size.h / 2,
})

const overlap = (a: Rect, b: Rect) =>
  a.position.x < b.position.x + b.size.w &&
  b.position.x < a.position.x + a.size.w &&
  a.position.y < b.position.y + b.size.h &&
  b.position.y < a.position.y + a.size.h

const isInside = (inner: Rect, outer: Rect) =>
  inner.position.x >= outer.position.x &&
  inner.position.y >= outer.position.y &&
  inner.position.x + inner.size.w <= outer.position.x + outer.size.w &&
  inner.position.y + inner.size.h <= outer.position.y + outer.size.h

const panel: Rect = { position: { x: 0, y: 0 }, size: PANEL_SIZE }

describe('getCellAtPosition', () => {
  test('the first pixel of the board that is not covered by the toolbar is the cell (0, 0)', () => {
    expect(getCellAtPosition({ x: 0, y: PANEL_SIZE.h })).toStrictEqual({
      column: 0,
      row: 0,
    })
  })

  test('the pixels of the board covered by the toolbar are not a cell', () => {
    expect(getCellAtPosition({ x: 0, y: BOARD_POSITION.y })).toBeNull()
  })

  test('the last pixel of the board is the cell (15, 9)', () => {
    const position = { x: CANVAS_SIZE.w - 1, y: BOARD_POSITION.y + 499 }

    expect(getCellAtPosition(position)).toStrictEqual({ column: 15, row: 9 })
  })

  test('the border between two columns belongs to the next column', () => {
    const y = PANEL_SIZE.h
    expect(getCellAtPosition({ x: 50, y })?.column).toBe(1)
    expect(getCellAtPosition({ x: 49, y })?.column).toBe(0)
  })

  test('the border between two rows belongs to the next row', () => {
    expect(getCellAtPosition({ x: 0, y: BOARD_POSITION.y + 50 })?.row).toBe(1)
  })

  test.each([
    ['the toolbar', { x: 100, y: 40 }],
    ['the left of the board', { x: -1, y: 200 }],
    ['the right of the board', { x: 800, y: 200 }],
    ['the bottom of the board', { x: 100, y: BOARD_POSITION.y + 500 }],
  ])('a position in %s is not a cell', (_name, position) => {
    expect(getCellAtPosition(position)).toBeNull()
  })
})

describe('getCellPosition', () => {
  test('the first cell is at the position of the board', () => {
    expect(getCellPosition({ column: 0, row: 0 })).toStrictEqual(BOARD_POSITION)
  })

  test('the center of every cell is a position of that cell', () => {
    const wrongCells: string[] = []
    for (let column = 0; column < 16; column++) {
      for (let row = 0; row < 10; row++) {
        const position = getCellPosition({ column, row })
        const found = getCellAtPosition({
          x: position.x + TILE_SIZE / 2,
          y: position.y + TILE_SIZE / 2,
        })
        if (found?.column !== column || found?.row !== row) {
          wrongCells.push(`${column},${row}`)
        }
      }
    }

    expect(wrongCells).toStrictEqual([])
  })
})

describe('the images of the toolbar', () => {
  // the PNG header has the width and the height at the bytes 16 to 23
  const getImageSize = (file: string) => {
    const data = readFileSync(file)
    return { w: data.readUInt32BE(16), h: data.readUInt32BE(20) }
  }

  test.each(['panel_editorv2_p1.png', 'panel_editorv2_p2.png'])(
    'the image %s has the size of the panel',
    (file) => {
      expect(getImageSize(`img/editor/${file}`)).toStrictEqual(PANEL_SIZE)
    },
  )

  test('the toolbar is as wide as the canvas', () => {
    expect(PANEL_SIZE.w).toBe(CANVAS_SIZE.w)
  })
})

describe.each(pages)('the elements of the page %i of the toolbar', (page) => {
  const elements = getPanelElements(page)

  test('all the zones are inside the toolbar', () => {
    expect(
      elements.every((element) => isInside(element.zone, panel)),
    ).toBeTruthy()
  })

  test('the zones do not overlap', () => {
    const overlaps = elements.some((a, i) =>
      elements.some((b, j) => i < j && overlap(a.zone, b.zone)),
    )

    expect(overlaps).toBeFalsy()
  })

  test('there is a tool element for every tool of the page', () => {
    const tools = elements.flatMap((element) =>
      element.type === 'tool' ? [element.tool] : [],
    )

    expect(tools).toStrictEqual(EDITOR_PAGE_TOOLS[page])
  })

  test('the frame of a tool is inside its zone', () => {
    const allInside = elements.every(
      (element) =>
        element.type !== 'tool' || isInside(element.frame, element.zone),
    )

    expect(allInside).toBeTruthy()
  })

  test('the actions of the page are test, export, clear and menu', () => {
    const actions = elements.flatMap((element) =>
      element.type === 'action' ? [element.action] : [],
    )

    expect(actions).toStrictEqual(Object.values(EDITOR_ACTION))
  })

  test('there is a tab for every page', () => {
    const tabs = elements.flatMap((element) =>
      element.type === 'page' ? [element.page] : [],
    )

    expect(tabs).toStrictEqual(pages)
  })

  test('the center of every zone gives its own element', () => {
    const found = elements.map((element) =>
      getPanelElementAtPosition(page, center(element.zone)),
    )

    expect(found).toStrictEqual(elements)
  })

  test('the message area does not overlap the zone of any element', () => {
    const overlaps = elements.some((element) =>
      overlap(element.zone, MESSAGE_AREA),
    )

    expect(overlaps).toBeFalsy()
  })
})

describe('the two pages share the common elements', () => {
  test('the test, export, clear and menu buttons are in the same place', () => {
    const actionsOf = (page: EditorPage) =>
      getPanelElements(page).filter((element) => element.type === 'action')

    expect(actionsOf(EDITOR_PAGE.FIRST)).toStrictEqual(
      actionsOf(EDITOR_PAGE.SECOND),
    )
  })

  test('a tool of the other page can not be selected', () => {
    const crystalCenter = center(getToolArea('crystal').zone)
    const element = getPanelElementAtPosition(EDITOR_PAGE.FIRST, crystalCenter)

    expect(element?.type === 'tool' && element.tool === 'crystal').toBeFalsy()
  })

  test('every tool has an area', () => {
    const everyToolHasArea = EDITOR_TOOLS.every(
      (info) => getToolArea(info.tool).frame.size.w > 0,
    )

    expect(everyToolHasArea).toBeTruthy()
  })
})

describe('getPanelElementAtPosition', () => {
  test('a position out of every element gives nothing', () => {
    expect(
      getPanelElementAtPosition(EDITOR_PAGE.FIRST, { x: 780, y: 5 }),
    ).toBeNull()
  })

  test('a position in the strip of the messages gives nothing', () => {
    expect(
      getPanelElementAtPosition(EDITOR_PAGE.FIRST, center(MESSAGE_AREA)),
    ).toBeNull()
  })

  test('the menu button is in the strip of the messages', () => {
    const element = getPanelElementAtPosition(
      EDITOR_PAGE.SECOND,
      center(getActionZone(EDITOR_ACTION.MENU)),
    )

    expect(element).toMatchObject({ type: 'action', action: 'menu' })
  })

  test('the first tab goes to the first page and the second tab to the second page', () => {
    const tabCenter = (tab: EditorPage) =>
      center(
        getPanelElements(EDITOR_PAGE.FIRST).find(
          (element) => element.type === 'page' && element.page === tab,
        )!.zone,
      )

    expect(
      getPanelElementAtPosition(
        EDITOR_PAGE.FIRST,
        tabCenter(EDITOR_PAGE.SECOND),
      ),
    ).toMatchObject({ type: 'page', page: EDITOR_PAGE.SECOND })
  })
})
