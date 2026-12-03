import { describe, expect } from 'vitest'
import {
  EDITOR_PAGE,
  EDITOR_PAGE_TOOLS,
  EDITOR_TOOLS,
  getOtherPage,
  getPageOfTool,
} from '../../src/editor/editorConstants'

const keysOfPage = (page: number) =>
  EDITOR_PAGE_TOOLS[page as 0 | 1].map(
    (tool) => EDITOR_TOOLS.find((info) => info.tool === tool)?.key,
  )

describe('the pages of the toolbar (the legacy panel)', () => {
  test('the first page has gateway, goal, ground, stone, path and ice path (keys 5 6 0 9 1 2)', () => {
    expect(keysOfPage(EDITOR_PAGE.FIRST)).toStrictEqual([
      '5',
      '6',
      '0',
      '9',
      '1',
      '2',
    ])
  })

  test('the second page has crystals, jumper, teleport in and teleport out (keys 3 4 7 8)', () => {
    expect(keysOfPage(EDITOR_PAGE.SECOND)).toStrictEqual(['3', '4', '7', '8'])
  })

  test('every tool is in exactly one page', () => {
    const allTools = [
      ...EDITOR_PAGE_TOOLS[EDITOR_PAGE.FIRST],
      ...EDITOR_PAGE_TOOLS[EDITOR_PAGE.SECOND],
    ]

    expect(allTools.sort()).toStrictEqual(
      EDITOR_TOOLS.map((info) => info.tool).sort(),
    )
  })

  test.each(EDITOR_TOOLS.map((info) => [info.tool]))(
    'the page of the tool %s contains the tool',
    (tool) => {
      const page = getPageOfTool(tool as (typeof EDITOR_TOOLS)[number]['tool'])

      expect(EDITOR_PAGE_TOOLS[page]).toContain(tool)
    },
  )

  test('the other page of the first page is the second one and the other way round', () => {
    expect(getOtherPage(EDITOR_PAGE.FIRST)).toBe(EDITOR_PAGE.SECOND)
    expect(getOtherPage(EDITOR_PAGE.SECOND)).toBe(EDITOR_PAGE.FIRST)
  })

  test('changing the page twice goes back to the same page', () => {
    expect(getOtherPage(getOtherPage(EDITOR_PAGE.FIRST))).toBe(
      EDITOR_PAGE.FIRST,
    )
  })
})
