import type p5 from 'p5'
import { StateManager } from '../../src/StateManager'
import { Button } from '../../src/hud/buttons/Button'
import { ButtonPage } from '../../src/hud/buttons/ButtonPage'
import { MenuSurvival } from '../../src/menus/MenuSurvival'
import { P5 } from '../../src/utils/P5'
import { KEY_LEFT, KEY_P, KEY_RIGHT } from '../../src/constants/keyboard'

describe('change the page of the Survival menu with the arrow keys', () => {
  const TOTAL_PAGES = 12
  const FIRST_NUMBER = { x: 20 + 2 * 32 + 16, y: 536 }
  const NEXT_GROUP = { x: 20 + 12 * 32 + 16, y: 536 }

  const mouse = { x: 0, y: 0 }
  P5.init(
    new Proxy(
      {},
      {
        get: (_, name) => {
          if (name === 'mouseX') return mouse.x
          if (name === 'mouseY') return mouse.y
          return () => {}
        },
      },
    ) as p5,
  )

  let shownPage: number
  const menuSurvival = new MenuSurvival(
    StateManager.getInstance(StateManager.STATE_MENU_SURVIVAL),
    {
      createMultiRows: ([page]: number[]) => {
        shownPage = page
        return []
      },
    } as never,
    { isGameModeTesting: () => false } as never,
    {
      getTotalPages: () => TOTAL_PAGES,
      // the only level of each page has the number of the page as its id
      getPageLevelsIds: (page: number) => [page],
    } as never,
  )

  const press = (keyCode: number, times = 1) => {
    for (let i = 0; i < times; i++) menuSurvival.keyPressed(keyCode)
  }

  const click = (position: { x: number; y: number }) => {
    Object.assign(mouse, position)
    menuSurvival.mouseClicked()
  }

  // the labels of the page buttons, and the one that is highlighted
  const drawPaginator = () => {
    const labels: string[] = []
    const highlighted: string[] = []
    vi.spyOn(Button.prototype, 'draw').mockImplementation(() => {})
    vi.spyOn(ButtonPage.prototype, 'draw').mockImplementation(function (
      this: ButtonPage,
    ) {
      labels.push(this.label)
    })
    vi.spyOn(ButtonPage.prototype, 'drawOff').mockImplementation(function (
      this: ButtonPage,
    ) {
      labels.push(this.label)
      highlighted.push(this.label)
    })
    menuSurvival.draw()
    vi.restoreAllMocks()
    return { labels, highlighted }
  }

  beforeEach(() => press(KEY_LEFT, TOTAL_PAGES))

  test('the right arrow shows the next page and the left arrow the previous one', () => {
    press(KEY_RIGHT, 2)
    expect(shownPage).toBe(3)
    expect(drawPaginator().highlighted).toStrictEqual(['3'])

    press(KEY_LEFT)
    expect(shownPage).toBe(2)
    expect(drawPaginator().highlighted).toStrictEqual(['2'])
  })

  test('the left arrow does nothing on the first page', () => {
    press(KEY_LEFT)

    expect(shownPage).toBe(1)
    expect(drawPaginator().highlighted).toStrictEqual(['1'])
  })

  test('the right arrow does nothing on the last page', () => {
    press(KEY_RIGHT, TOTAL_PAGES + 3)
    expect(shownPage).toBe(TOTAL_PAGES)
    expect(drawPaginator().highlighted).toStrictEqual(['12'])

    press(KEY_LEFT)
    expect(shownPage).toBe(11)
  })

  test('the page buttons follow the page to another group, in both directions', () => {
    press(KEY_RIGHT, 10)
    expect(shownPage).toBe(11)
    expect(drawPaginator()).toStrictEqual({
      labels: ['<<', '11', '12', '>>'],
      highlighted: ['11'],
    })

    press(KEY_LEFT)
    expect(shownPage).toBe(10)
    expect(drawPaginator().labels).toHaveLength(12)
    expect(drawPaginator().highlighted).toStrictEqual(['10'])
  })

  test('the arrows go on from the page that was clicked', () => {
    click(NEXT_GROUP)
    click(FIRST_NUMBER)
    expect(shownPage).toBe(11)

    press(KEY_RIGHT)
    expect(shownPage).toBe(12)
  })

  test('after only looking at another group, the arrows go on from the current page', () => {
    click(NEXT_GROUP)
    press(KEY_RIGHT)

    expect(shownPage).toBe(2)
    expect(drawPaginator().highlighted).toStrictEqual(['2'])
  })

  test('other keys stay on the same page', () => {
    press(KEY_P)

    expect(shownPage).toBe(1)
  })
})
