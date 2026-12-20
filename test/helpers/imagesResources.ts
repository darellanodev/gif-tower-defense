import { Image } from 'p5'

// the tests do not load any image: a null stands for every p5 Image
export const nullImages = (count: number) =>
  Array(count).fill(null) as unknown as Image[]

export const img = null as unknown as Image
export const images = nullImages(3)

export const magicUFOButtonImages = nullImages(3)
export const magicFireballButtonImages = nullImages(3)
export const magicIceballButtonImages = nullImages(3)

export const greenTowerButtonImages = nullImages(3)
export const redTowerButtonImages = nullImages(3)
export const yellowTowerButtonImages = nullImages(3)
