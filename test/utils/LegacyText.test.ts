import { describe, expect } from 'vitest'
import { cleanLegacyText, repairMojibake } from '../../src/utils/LegacyText'

describe('repairMojibake', () => {
  test.each([
    ['DÃ©jÃ\u00a0 vu', 'Déjà vu'],
    ['Ãžunderball', 'Þunderball'],
    ['this cost Â£1.99', 'this cost £1.99'],
    ['AYAMAN-Î²', 'AYAMAN-β'],
  ])('the legacy text %s is repaired', (broken, expected) => {
    expect(repairMojibake(broken)).toBe(expected)
  })

  test('a text with only ASCII symbols is not changed', () => {
    expect(repairMojibake('serpent << 1 >>')).toBe('serpent << 1 >>')
  })

  test('a text that is already well encoded is not changed', () => {
    expect(repairMojibake('Déjà vu')).toBe('Déjà vu')
  })

  test('a lonely mojibake lead symbol is not changed', () => {
    expect(repairMojibake('Ã')).toBe('Ã')
  })

  test('a text with symbols that are not in the legacy encoding is not changed', () => {
    expect(repairMojibake('Ã© β')).toBe('Ã© β')
  })
})

describe('cleanLegacyText', () => {
  test('the backslashes left by the legacy escaping are removed', () => {
    expect(cleanLegacyText('long\\\\\\\\way4')).toBe('longway4')
  })

  test('the spaces around the text are removed', () => {
    expect(cleanLegacyText('  Ouch my testicals ')).toBe('Ouch my testicals')
  })

  test('an apostrophe is kept', () => {
    expect(cleanLegacyText("Don't.Be.Square!")).toBe("Don't.Be.Square!")
  })

  test('the mojibake is repaired', () => {
    expect(cleanLegacyText('<< DÃ©jÃ\u00a0 vu >>')).toBe('<< Déjà vu >>')
  })
})
