import type p5 from 'p5'
import { vi } from 'vitest'
import { Button } from '../../src/hud/buttons/Button'
import { SpeedButton } from '../../src/hud/buttons/SpeedButton'
import { BUTTON_INDEX_IMAGE } from '../../src/constants/button'
import { KEY_S } from '../../src/constants/keyboard'
import { GameSpeed } from '../../src/GameSpeed'
import { StateManager } from '../../src/StateManager'
import { Controls } from '../../src/player/Controls'
import { Images } from '../../src/resources/Images'
import { P5 } from '../../src/utils/P5'

const mouse = { x: 320, y: 69 }
const outside = { x: 320, y: 44 }
const text = vi.fn()
const p5Mock = {
  mouseX: mouse.x,
  mouseY: mouse.y,
  mouseButton: 'left',
  LEFT: 'left',
  CENTER: 'center',
  image: vi.fn(),
  text,
  push: vi.fn(),
  pop: vi.fn(),
  noStroke: vi.fn(),
  fill: vi.fn(),
  textSize: vi.fn(),
  textAlign: vi.fn(),
}

const state = StateManager.getInstance(StateManager.STATE_PLAY_SURVIVAL)
const speed = new GameSpeed()
const pause = new Button({ x: 268, y: 30 }, { w: 76, h: 24 }, [])
const controls = new Controls(
  state,
  undefined as never,
  undefined as never,
  pause,
  undefined as never,
  undefined as never,
  undefined as never,
  undefined as never,
  undefined as never,
  undefined as never,
  speed,
)

beforeEach(() => {
  state.setPlay()
  speed.reset()
  p5Mock.mouseX = mouse.x
  p5Mock.mouseY = mouse.y
  p5Mock.mouseButton = 'left'
  P5.init(p5Mock as unknown as p5)
  Images.buttonSpeedImages = Array.from({ length: 6 }, () => ({}) as p5.Image)
  text.mockClear()
})

test('click and S share the same speed and rotate through 1, 2 and 4', () => {
  const button = new SpeedButton(speed)
  button.draw()
  expect(text).toHaveBeenLastCalledWith('×1', 325, 69.5)
  expect(button.getStateDraw(outside)).toBe(BUTTON_INDEX_IMAGE.ON)
  expect(button.getStateDraw(mouse)).toBe(BUTTON_INDEX_IMAGE.ON_HOVER)

  controls.mouseClicked()
  button.draw()
  expect(speed.updatesPerFrame).toBe(2)
  expect(text).toHaveBeenLastCalledWith('×2', 325, 69.5)
  expect(button.getStateDraw(outside)).toBe(BUTTON_INDEX_IMAGE.CHECKED)
  expect(button.getStateDraw(mouse)).toBe(BUTTON_INDEX_IMAGE.CHECKED_HOVER)

  controls.keyPressed(KEY_S)
  button.draw()
  expect(text).toHaveBeenLastCalledWith('×4', 325, 69.5)
  controls.mouseClicked()
  button.draw()
  expect(text).toHaveBeenLastCalledWith('×1', 325, 69.5)
  expect(button.isChecked).toBe(false)
})

test('paused clicks do not change speed but the original S shortcut does', () => {
  state.setPause()
  controls.mouseClicked()
  expect(speed.updatesPerFrame).toBe(1)
  controls.keyPressed(KEY_S)
  expect(speed.updatesPerFrame).toBe(2)
  controls.mouseClicked()
  expect(speed.updatesPerFrame).toBe(2)
})

test('resetting speed clears the active appearance the next time the HUD draws', () => {
  const button = new SpeedButton(speed)
  speed.next()
  button.draw()
  expect(button.isChecked).toBe(true)
  speed.reset()
  button.draw()
  expect(button.isChecked).toBe(false)
  expect(text).toHaveBeenLastCalledWith('×1', 325, 69.5)
})

test('the speed button does not overlap pause, and right clicks do not toggle it', () => {
  expect(SpeedButton.contains(mouse)).toBe(true)
  expect(SpeedButton.contains(outside)).toBe(false)
  expect(pause.isMouseInside(mouse)).toBe(false)
  p5Mock.mouseButton = 'right'
  controls.mouseClicked()
  expect(speed.updatesPerFrame).toBe(1)
})
