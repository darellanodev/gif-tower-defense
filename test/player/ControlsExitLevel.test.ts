import type p5 from 'p5'
import { StateManager } from '../../src/StateManager'
import { Controls } from '../../src/player/Controls'
import { P5 } from '../../src/utils/P5'
import { KEY_ESC, KEY_N, KEY_P, KEY_Y } from '../../src/constants/keyboard'

describe('leave the level', () => {
  P5.init(new Proxy({}, { get: () => () => {} }) as p5)
  const stateManager = StateManager.getInstance(
    StateManager.STATE_PLAY_SURVIVAL,
  )
  // these keys only need the state of the game
  const controls = new Controls(
    stateManager,
    ...([] as unknown as [
      never,
      never,
      never,
      never,
      never,
      never,
      never,
      never,
      never,
      never,
    ]),
  )

  beforeEach(() => stateManager.setPlay())

  test('Esc stops the game and asks first', () => {
    controls.keyPressed(KEY_ESC)

    expect(stateManager.isConfirmingExit()).toBe(true)
    expect(stateManager.isPlaying()).toBe(false)
  })

  test('Y goes to the main menu', () => {
    controls.keyPressed(KEY_ESC)
    controls.keyPressed(KEY_Y)

    expect(stateManager.state).toBe(StateManager.STATE_MENU_MAIN)
  })

  test.each([KEY_N, KEY_ESC])('the key %i goes back to the game', (key) => {
    controls.keyPressed(KEY_ESC)
    controls.keyPressed(key)

    expect(stateManager.isPlaying()).toBe(true)
  })

  test('a paused game is still paused after answering no', () => {
    stateManager.setPause()

    controls.keyPressed(KEY_ESC)
    controls.keyPressed(KEY_P)
    controls.keyPressed(KEY_N)

    expect(stateManager.isPaused()).toBe(true)
  })

  test('after the game over Esc leaves without asking', () => {
    stateManager.setGameOver()

    controls.keyPressed(KEY_ESC)

    expect(stateManager.state).toBe(StateManager.STATE_MENU_MAIN)
  })
})
