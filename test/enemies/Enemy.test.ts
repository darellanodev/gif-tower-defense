import { MAGIC_ICEBALL_FREEZE_ENEMY_MAX_TIME } from '../../src/constants/magics'
import { describe, expect } from 'vitest'
import { Enemy } from '../../src/enemies/Enemy'
import { EnemyInstancesManager } from '../../src/enemies/EnemyInstancesManager'
import {
  createBossEnemy,
  createNormalEnemy,
  updateEnemyInstancesTimes,
} from '../helpers/enemyCreator'

test('alive, when the instance is recently created, return true', () => {
  const enemyInstancesManager = new EnemyInstancesManager()
  createNormalEnemy(enemyInstancesManager)

  const result = enemyInstancesManager.getAll()[0].isAlive
  expect(result).toBeTruthy()
})
test('dead, when the instance is recently created, return false', () => {
  const enemyInstancesManager = new EnemyInstancesManager()
  createNormalEnemy(enemyInstancesManager)

  const result = enemyInstancesManager.getAll()[0].isDead
  expect(result).toBeFalsy()
})
test('id, when the instance is recently created, return 1 for the id of the first enemy', () => {
  const enemyInstancesManager = new EnemyInstancesManager()
  createNormalEnemy(enemyInstancesManager)

  const result = enemyInstancesManager.getAll()[0].id
  expect(result).toBe(1)
})
test('position, when the instance is recently created, return the same as the initial position', () => {
  const enemyInstancesManager = new EnemyInstancesManager()
  createNormalEnemy(enemyInstancesManager)

  const result = enemyInstancesManager.getAll()[0].position
  expect(result).toStrictEqual({ x: 100, y: 200 })
})
test('winner, when the instance is recently created, return false', () => {
  const enemyInstancesManager = new EnemyInstancesManager()
  createNormalEnemy(enemyInstancesManager)

  const result = enemyInstancesManager.getAll()[0].isWinner
  expect(result).toBeFalsy()
})

describe('isBoss', () => {
  test('when the instance is a boss enemy, return true', () => {
    const enemyInstancesManager = new EnemyInstancesManager()
    createBossEnemy(enemyInstancesManager)

    const result = enemyInstancesManager.getAll()[0].isBoss
    expect(result).toBeTruthy()
  })
  test('when the instance is a normal enemy, return false', () => {
    const enemyInstancesManager = new EnemyInstancesManager()
    createNormalEnemy(enemyInstancesManager)

    const result = enemyInstancesManager.getAll()[0].isBoss
    expect(result).toBeFalsy()
  })
})

describe('maxHealth', () => {
  test('when is a Boss enemy, return wave * 25', () => {
    const enemyInstancesManager = new EnemyInstancesManager()
    createBossEnemy(enemyInstancesManager)

    const result = enemyInstancesManager.getAll()[0].maxHealth

    const wave = 1
    const expected = wave * 25
    expect(result).toBe(expected)
  })
  test('when is a normal enemy, return wave (1) * 3 + waveEnemies (3) * 2', () => {
    const enemyInstancesManager = new EnemyInstancesManager()
    createNormalEnemy(enemyInstancesManager)

    const result = enemyInstancesManager.getAll()[0].maxHealth

    const wave = 1 // default value in createNormalEnemy helper function
    const waveEnemies = 3 // default value in createNormalEnemy helper function

    const expected = wave * 3 + waveEnemies * 2
    expect(result).toBe(expected)
  })
})

describe('resetCreationState', () => {
  test('after creating enemies, the counters start again and enemies can be created', () => {
    Enemy.waveEnemies = 7
    Enemy.createEnemyTime = 12
    Enemy.allowCreateEnemies = false

    Enemy.resetCreationState()

    expect(Enemy.waveEnemies).toBe(0)
    expect(Enemy.createEnemyTime).toBe(0)
    expect(Enemy.allowCreateEnemies).toBe(true)
  })
})

describe('dropFromUFO', () => {
  test('moves the enemy to the start position at once, before its next update', () => {
    const enemyInstancesManager = new EnemyInstancesManager()
    createNormalEnemy(enemyInstancesManager)
    const enemy = enemyInstancesManager.getAll()[0]
    updateEnemyInstancesTimes(enemyInstancesManager, 60)
    expect(enemy.position).not.toStrictEqual({ x: 100, y: 200 })

    enemy.dropFromUFO()

    expect(enemy.position).toStrictEqual({ x: 100, y: 200 })
  })
})

describe('freeze', () => {
  const createMovingEnemy = () => {
    const enemyInstancesManager = new EnemyInstancesManager()
    createNormalEnemy(enemyInstancesManager)
    const enemy = enemyInstancesManager.getAll()[0]
    const update = (times: number) =>
      updateEnemyInstancesTimes(enemyInstancesManager, times)
    return { enemy, update }
  }

  test('a second freeze adds its whole time to the time that is left', () => {
    const { enemy, update } = createMovingEnemy()
    const start = { ...enemy.position }

    enemy.freeze()
    update(100)
    enemy.freeze()
    update(MAGIC_ICEBALL_FREEZE_ENEMY_MAX_TIME * 2 - 100)
    expect(enemy.position).toStrictEqual(start)

    update(2)
    expect(enemy.position).not.toStrictEqual(start)
  })

  test('after thawing, a new freeze lasts the normal time', () => {
    const { enemy, update } = createMovingEnemy()
    enemy.freeze()
    enemy.freeze()
    update(MAGIC_ICEBALL_FREEZE_ENEMY_MAX_TIME * 2 + 1)

    enemy.freeze()
    update(MAGIC_ICEBALL_FREEZE_ENEMY_MAX_TIME + 1)
    const thawed = { ...enemy.position }
    update(1)

    expect(enemy.position).not.toStrictEqual(thawed)
  })
})

describe('frozenSecondsLeft', () => {
  const createEnemy = () => {
    const enemyInstancesManager = new EnemyInstancesManager()
    createNormalEnemy(enemyInstancesManager)
    const enemy = enemyInstancesManager.getAll()[0]
    const update = (times: number) =>
      updateEnemyInstancesTimes(enemyInstancesManager, times)
    return { enemy, update }
  }

  test('is null when the enemy is not frozen', () => {
    const { enemy, update } = createEnemy()
    expect(enemy.frozenSecondsLeft).toBeNull()

    enemy.freeze()
    update(MAGIC_ICEBALL_FREEZE_ENEMY_MAX_TIME + 1)

    expect(enemy.frozenSecondsLeft).toBeNull()
  })

  test('counts down the seconds that are left, rounded up', () => {
    const { enemy, update } = createEnemy()
    enemy.freeze()
    expect(enemy.frozenSecondsLeft).toBe(9)

    update(60)
    expect(enemy.frozenSecondsLeft).toBe(8)

    enemy.freeze()
    expect(enemy.frozenSecondsLeft).toBe(16)
  })
})
