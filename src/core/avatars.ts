/**
 * 5.16: de aangeleverde avatars (public/avatars, 192 px, vierkant) voor alle personen uit de ingebouwde lijst, gelijk aan Android.
 * De koppeling gaat op naam (zonder letterkast en accenten), dus ook een bekende persoon of een persoon die je uit de zoeklijst
 * toevoegt krijgt de goede. Een eigen foto gaat voor; wie geen avatar heeft, houdt zijn icoon of de initialen.
 */
import list from '../assets/avatars.json'
import roles from '../assets/rolemodels.json'
import { norm } from './personsearch'

const byName = new Map((list as { file: string; name: string }[]).map(x => [norm(x.name), x.file]))

/** 31 dec: een andere naam uit de lijst (alias, zoals "Cleopatra VII" voor Cleopatra) wijst naar de avatar van die persoon */
const byAlias = new Map((roles as { n: string; a?: string[] }[]).flatMap(m => (m.a ?? []).map(x => [norm(x), norm(m.n)] as [string, string])))

/** Bestandsnaam van de avatar voor een persoon met deze naam, of null. */
export function avatarFile(name: string): string | null {
  const n = norm(name); const own = byName.get(n); if (own != null) return own
  const to = byAlias.get(n); return to == null ? null : byName.get(to) ?? null
}
/** Adres van de avatar (ten opzichte van de pagina), of null. */
export function avatarUrl(name: string): string | null { const f = avatarFile(name); return f == null ? null : 'avatars/' + f }
/** Alle bestandsnamen en genormaliseerde namen (voor tests). */
export const avatarFiles = (): string[] => [...byName.values()]
export const avatarNames = (): string[] => [...byName.keys()]
