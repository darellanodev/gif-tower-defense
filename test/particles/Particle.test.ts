import { Vector } from 'p5'
import { Particle } from '../../src/particles/Particle'

test('the particles of an explosion fly in every direction', () => {
  const directions = new Set<string>()

  for (let i = 0; i < 1000; i++) {
    const particle = new Particle(new Vector(0, 0), 1, [0, 0, 0])
    particle.update()
    particle.update()
    const { x, y } = particle.position
    // one of the eight sectors of 45 degrees
    directions.add(String(Math.floor((Math.atan2(y, x) / Math.PI) * 4 + 4) % 8))
  }

  expect(directions.size).toBe(8)
})
