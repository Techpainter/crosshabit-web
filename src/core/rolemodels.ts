/*
 * 14 dec (D4): ingebouwde lijst bekende personen (seed-laag) voor het zoekveld in Inspiratie. Alles lokaal, geen netwerk.
 * Formaat per persoon: n (naam), b (geboren), d (overleden, null = leeft), c (categorie), nl (Nederland/Vlaanderen), a (aliassen), r (rol per taal).
 * Puur: geen DOM. De UI laadt de lijst pas bij het eerste gebruik (loadRoleModels).
 */
import { trl } from './i18n'
import { norm, wordStartAt } from './personsearch'

export interface RoleModel { n: string; b: number; d: number | null; c: string; nl?: boolean; a: string[]; r: Record<string, string> }

/** Aantal personen in de ingebouwde lijst (één plek om dat later te wijzigen). */
export const ROLE_MODEL_COUNT = 502
/** Zoveel treffers in de dropdown. */
export const ROLE_MODEL_HITS = 5

let cache: RoleModel[] | null = null
export function roleModelsLoaded(): RoleModel[] | null { return cache }
export async function loadRoleModels(): Promise<RoleModel[]> {
  if (cache) return cache
  const m = await import('../assets/rolemodels.json')
  cache = (m.default as RoleModel[]).slice(0, ROLE_MODEL_COUNT)
  return cache
}

/** Rol met jaartallen, zoals de standaardpersonen: "Filosoof, 1724–1804" of "Schrijver, geboren 1947". */
export function roleLine(m: RoleModel, lang: string): string {
  const role = m.r[lang] ?? m.r.en ?? ''
  const years = m.d == null ? trl(lang, 'born_0', String(m.b)) : `${m.b}–${m.d}`
  return role === '' ? years : `${role}, ${years}`
}

/** Begint [q] (genormaliseerd) een woord in de naam of in een alias? 0 = de naam begint ermee, 1 = een ander woord of een alias. */
export function roleModelRank(m: RoleModel, q: string): number | null {
  const at = wordStartAt(norm(m.n), q); if (at != null) return at === 0 ? 0 : 1
  return m.a.some(x => wordStartAt(norm(x), q) != null) ? 1 : null
}

export interface RoleHit { id: string; name: string; sub: string; inList: boolean; model: RoleModel | null }

/**
 * Treffers voor [query]: eerst je eigen personen, daarna de ingebouwde lijst; binnen elke groep eerst namen die met de tekst beginnen.
 * Een ingebouwde persoon met dezelfde naam als een eigen persoon telt één keer ("al in je lijst"). [exact]: staat precies deze naam al in je lijst of in de ingebouwde lijst?
 */
export function roleModelHits(list: readonly RoleModel[], own: readonly { id: string; name: string; about: string }[], query: string, lang: string, max = ROLE_MODEL_HITS): { hits: RoleHit[]; exact: boolean } {
  const q = norm(query); if (q === '') return { hits: [], exact: false }
  const ownNames = new Set(own.map(p => norm(p.name)))
  const found: [RoleHit, number][] = []
  for (const p of own) { const at = wordStartAt(norm(p.name), q); if (at != null) found.push([{ id: p.id, name: p.name, sub: p.about, inList: true, model: null }, at === 0 ? 0 : 1]) }
  for (const m of list) {
    // 31 dec: ook als je eigen persoon een andere naam uit de lijst draagt (Cleopatra VII = Cleopatra), telt hij één keer
    if (ownNames.has(norm(m.n)) || (m.a ?? []).some(x => ownNames.has(norm(x)))) continue
    const r = roleModelRank(m, q); if (r != null) found.push([{ id: 'rm:' + m.n, name: m.n, sub: roleLine(m, lang), inList: false, model: m }, 2 + r])
  }
  found.sort((a, b) => a[1] - b[1])
  // een treffer met precies deze naam (eigen of ingebouwd): geen stippellijn, anders ontstaat er een losse kopie
  return { hits: found.slice(0, max).map(x => x[0]), exact: ownNames.has(q) || found.some(x => norm(x[0].name) === q) }
}
