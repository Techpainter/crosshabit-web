/*
 * Start: de opslag openen (IndexedDB, met localStorage als reserve), staat laden, thema en scrollgebied klaarzetten, de app tekenen, dagwissels volgen en (alleen in de
 * productiebuild) de service worker registreren voor offline gebruik.
 */
import { Photos } from './core/photos'
import { render } from 'preact'
import { effect } from '@preact/signals'
import './ui/ui.css'
import { AppStore, reportSaveFailed } from './state'
import { IdbStore } from './core/idbstore'
import { STORE_KEY } from './core/store'
import { I18n } from './core/i18n'
import { startTheme } from './ui/theme'
import { startViewport, installTouchGuard } from './ui/dom'
import { App } from './app'

// nieuwe dag? (taken naar het Archief) bij openen, bij terugkeren in de app en elk heel uur
function scheduleTick(): void {
  const now = new Date(); const next = new Date(now); next.setHours(now.getHours() + 1, 0, 0, 500)
  setTimeout(() => { AppStore.dayCheck(); scheduleTick() }, next.getTime() - now.getTime())
}

// W-03: eerst de opslag (IndexedDB, met localStorage als reserve) openen, dan pas de app tekenen
async function start(): Promise<void> {
  const store = await IdbStore.open(STORE_KEY, reportSaveFailed)
  AppStore.init(store)
  void Photos.load()
  startTheme()
  startViewport()
  installTouchGuard()
  // taal van de pagina = taal van de app
  effect(() => { document.documentElement.lang = I18n.locale(AppStore.db.lang).split('-')[0] })
  // het venster gaat dicht of naar de achtergrond: wat nog klaarstaat meteen wegschrijven
  const flush = () => { if (store instanceof IdbStore) void store.flush() }
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush() })

  AppStore.dayCheck(); scheduleTick()
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') AppStore.dayCheck() })
  render(<App />, document.getElementById('app')!)
}
void start()

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline niet beschikbaar */ }) })
}
