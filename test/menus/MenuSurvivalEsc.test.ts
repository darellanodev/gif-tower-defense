import type p5 from 'p5'
import { StateManager } from '../../src/StateManager'
import { MenuSurvival } from '../../src/menus/MenuSurvival'
import { P5 } from '../../src/utils/P5'
import { KEY_ESC, KEY_P } from '../../src/constants/keyboard'

describe('leave the Survival menu', () => {
  P5.init(new Proxy({}, { get: () => () => {} }) as p5)
  const stateManager = StateManager.getInstance(
    StateManager.STATE_MENU_SURVIVAL,
  )
  // Esc only needs the state of the game
  const menuSurvival = new MenuSurvival(
    stateManager,
    { createMultiRows: () => [] } as never,
    {} as never,
    { getTotalPages: () => 1, getPageLevelsIds: () => [] } as never,
  )

  beforeEach(() => stateManager.setMenuSurvival())

  test('Esc goes back to the main menu', () => {
    menuSurvival.keyPressed(KEY_ESC)

    expect(stateManager.state).toBe(StateManager.STATE_MENU_MAIN)
  })

  test('other keys stay in the Survival menu', () => {
    menuSurvival.keyPressed(KEY_P)

    expect(stateManager.state).toBe(StateManager.STATE_MENU_SURVIVAL)
  })
})
