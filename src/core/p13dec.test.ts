import { describe, expect, it } from 'vitest'
import { Person } from './model'
import { pickFamous } from './backgrounds'

describe('13 dec: persoonsmodus', () => {
  it('bekende personen tonen de achternaam, eigen personen de voornaam', () => {
    expect(new Person('a', { key: 'darwin' }).shortName('nl')).toBe('Darwin')
    expect(new Person('b', { key: 'dali' }).shortName('nl')).toBe('Dalí')
    expect(new Person('c', { key: 'vangogh' }).shortName('nl')).toBe('Van Gogh')
    expect(new Person('d', { customName: 'Anna de Vries' }).shortName('nl')).toBe('Anna')
    expect(new Person('e', { customName: '  Oma ' }).shortName('nl')).toBe('Oma')
  })
  it('een hoog telefoonscherm krijgt de hoge staande foto', () => {
    const fb = { l: [{ src: 'img/x-l1.webp', focus: 'left' as const }], p: ['img/x-1080.webp'] }
    expect(pickFamous(fb, 0, 390, 844, 3)?.src).toBe('img/x-1440.webp')
    expect(pickFamous(fb, 0, 390, 844, 2)?.src).toBe('img/x-1080.webp')
    expect(pickFamous(fb, 0, 1280, 800, 2)?.src).toBe('img/x-l1.webp')
  })
})
