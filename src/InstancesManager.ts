// what every managed instance must offer
interface Instance {
  isAlive: boolean
  draw(): void
}

export class InstancesManager<T extends Instance> {
  instances: T[]
  constructor() {
    this.instances = []
  }

  getAll() {
    return this.instances
  }

  removeDeadInstances() {
    this.instances = this.instances.filter((instance) => instance.isAlive)
  }

  drawInstances() {
    this.instances.forEach((instance) => {
      instance.draw()
    })
  }
}
