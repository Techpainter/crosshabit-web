import { describe, expect, it } from 'vitest'
import { avatarFile, avatarFiles, avatarNames, avatarUrl } from './avatars'
import { norm } from './personsearch'
import models from '../assets/rolemodels.json'

/** 5.16: aangeleverde avatars voor alle personen uit de lijst; gelijk aan RoleModelsTest op Android. */
describe('avatars', () => {
  const onDisk = Object.keys(import.meta.glob('../../public/avatars/*')).map(p => p.slice(p.lastIndexOf('/') + 1))
  it('elk bestand bestaat en er zijn geen losse bestanden', () => {
    expect(avatarFiles().length).toBe(502)
    expect(new Set(onDisk)).toEqual(new Set(avatarFiles()))
  })
  it('iedereen uit de lijst heeft een avatar', () => {
    const names = new Set((models as { n: string }[]).map(m => norm(m.n)))
    expect(new Set(avatarNames())).toEqual(names)
  })
  it('op naam, zonder letterkast en accenten; eigen personen niet', () => {
    expect(avatarFile('Albert Einstein')).toBe('einstein.webp'); expect(avatarFile('salvador dali')).toBe('dali.webp')
    expect(avatarFile('Isaac Newton')).toBe('isaac-newton.webp'); expect(avatarUrl('Isaac Newton')).toBe('avatars/isaac-newton.webp')
    expect(avatarFile('Mijn Buurman')).toBeNull(); expect(avatarFile('')).toBeNull()
  })
})

describe('31 dec: alias uit de lijst', () => {
  it('Cleopatra VII krijgt de avatar van Cleopatra', () => {
    expect(avatarFile('Cleopatra VII')).toBe(avatarFile('Cleopatra'))
    expect(avatarFile('Cleopatra VII')).not.toBeNull()
  })
})
