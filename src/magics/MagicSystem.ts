import { EnemySystem } from '../enemies/EnemySystem'
import { MagicInstancesManager } from './MagicInstancesManager'

export class MagicSystem {
  magicFireballInstancesManager: MagicInstancesManager
  magicIceballInstancesManager: MagicInstancesManager
  magicUFOInstancesManager: MagicInstancesManager

  constructor(enemySystem: EnemySystem) {
    this.magicFireballInstancesManager = new MagicInstancesManager(
      enemySystem.enemyInstancesManager,
    )
    this.magicIceballInstancesManager = new MagicInstancesManager(
      enemySystem.enemyInstancesManager,
    )
    this.magicUFOInstancesManager = new MagicInstancesManager(
      enemySystem.enemyInstancesManager,
    )
  }

  // the fireballs and iceballs go along the path: they are drawn under the menu
  drawBalls() {
    this.magicFireballInstancesManager.drawInstances()
    this.magicIceballInstancesManager.drawInstances()
  }

  // the UFOs fly over everything
  drawUFOs() {
    this.magicUFOInstancesManager.drawInstances()
  }

  update() {
    if (this.magicUFOInstancesManager === null) {
      throw new Error('magicUFOInstancesManager is null')
    }
    if (this.magicIceballInstancesManager === null) {
      throw new Error('magicIceballInstancesManager is null')
    }
    if (this.magicFireballInstancesManager === null) {
      throw new Error('magicFireballInstancesManager is null')
    }

    this.magicFireballInstancesManager.updateInstances()
    this.magicFireballInstancesManager.removeDeadInstances()

    this.magicIceballInstancesManager.updateInstances()
    this.magicIceballInstancesManager.removeDeadInstances()

    this.magicUFOInstancesManager.updateInstances()
    this.magicUFOInstancesManager.removeDeadInstances()
  }
}
