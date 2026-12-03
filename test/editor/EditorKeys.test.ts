import { describe, expect } from 'vitest'
import { EDITOR_ACTION, EDITOR_TOOL } from '../../src/editor/editorConstants'
import { getCommandForKey, KEY_ESCAPE } from '../../src/editor/EditorKeys'

const keyCodeOf = (character: string) => character.charCodeAt(0)

describe('the number keys select the tools of the legacy editor', () => {
  test.each([
    ['0', EDITOR_TOOL.GROUND],
    ['1', EDITOR_TOOL.PATH],
    ['9', EDITOR_TOOL.STONE],
    ['2', EDITOR_TOOL.ICE],
    ['5', EDITOR_TOOL.START],
    ['6', EDITOR_TOOL.END],
    ['3', EDITOR_TOOL.CRYSTAL],
    ['4', EDITOR_TOOL.JUMPER],
    ['7', EDITOR_TOOL.TELEPORT_IN],
    ['8', EDITOR_TOOL.TELEPORT_OUT],
  ])('the key %s selects the tool %s', (key, tool) => {
    expect(getCommandForKey(keyCodeOf(key))).toStrictEqual({
      type: 'tool',
      tool,
    })
  })

  test.each(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'])(
    'the numeric keypad key %s works like the number key',
    (digit) => {
      const numpadCode = 96 + Number(digit)

      expect(getCommandForKey(numpadCode)).toStrictEqual(
        getCommandForKey(keyCodeOf(digit)),
      )
    },
  )
})

describe('the other keys', () => {
  test('C clears the map', () => {
    expect(getCommandForKey(keyCodeOf('C'))).toStrictEqual({
      type: 'action',
      action: EDITOR_ACTION.CLEAR,
    })
  })

  test('E exports the level', () => {
    expect(getCommandForKey(keyCodeOf('E'))).toStrictEqual({
      type: 'action',
      action: EDITOR_ACTION.EXPORT,
    })
  })

  test('T tests the level', () => {
    expect(getCommandForKey(keyCodeOf('T'))).toStrictEqual({
      type: 'action',
      action: EDITOR_ACTION.TEST,
    })
  })

  test('M changes the page of the toolbar', () => {
    expect(getCommandForKey(keyCodeOf('M'))).toStrictEqual({
      type: 'togglePage',
    })
  })

  test('Escape goes back to the menu', () => {
    expect(getCommandForKey(KEY_ESCAPE)).toStrictEqual({
      type: 'action',
      action: EDITOR_ACTION.MENU,
    })
  })

  test.each(['A', 'Z', ' '])('the key %s does nothing', (key) => {
    expect(getCommandForKey(keyCodeOf(key))).toBeNull()
  })
})
