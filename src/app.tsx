/*
 * Het hoofdscherm (HabitApp uit MainActivity.kt): bovenbalk met dagkeuze, quoteknop en tandwiel; de quote; de tabbladen
 * Dag / Habits / Inspiratie / Maand (Instellingen = 5e scherm achter het tandwiel); de melding onder de tabbladen; het scherm zelf;
 * de vaste balk onderaan (Ui.bottomBar), de laag boven alles (Ui.overlay), de melding onderin (Ui.toast) en de confetti.
 * De pagina zelf scrolt (Ui.scroll = document.scrollingElement).
 */
import { SettingsPulse } from './screens/settings'
import { BgLayer, bgShown, cardVars, useBgSource } from './ui/bglayer'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from './state'
import { tr } from './core/i18n'
import { Quotes } from './core/quotes'
import { today, parseKey } from './core/dates'
import { DateBar, GEAR, QuoteIcon, SvgPaths, Dialog, TextBtn, textWidth, usePal, reducedMotion, lockScroll, scrollToTop } from './ui'
import { pickerFallback, jumpTo, TopPin, searchHolds } from './ui/dom'
import { NEW_FOLDER } from './core/model'
import { DatePopover } from './ui/datepop'
import { TodayScreen, TvSwap } from './screens/today'
import { MasksButton, OvClock } from './ui/persona'
import { InspoScreen } from './screens/habits'
import { PeopleScreen } from './screens/people'
import { MonthScreen } from './screens/month'
import { SettingsScreen } from './screens/settings'
import { webText } from './screens/settings-parts'
import { DataHost, ExportReminder } from './screens/export-flow'

const TAB_KEY = 'crosshabit-tab'
function savedTab(): number { try { const n = parseInt(sessionStorage.getItem(TAB_KEY) ?? '0', 10); return n >= 0 && n <= 4 ? n : 0 } catch { return 0 } }

export function App() {
  const [tab, setTabRaw] = useState(savedTab)
  // 20 dec (versie 26, Techpainter): bij wisselen van tab blijft de scrollpositie gelijk aan die van de vorige tab (niets verspringt)
  const keepY = useRef(0)
  const setTab = (t: number) => {
    keepY.current = window.scrollY
    setTabRaw(t); try { sessionStorage.setItem(TAB_KEY, String(t)) } catch { /* privémodus */ }
  }
  const tabNow = useRef(tab)
  useLayoutEffect(() => {
    if (tabNow.current === tab) return
    tabNow.current = tab
    const y = keepY.current
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y)
    if (y <= 0) return
    // de nieuwe tab kan pas iets later zijn volle hoogte hebben (lijsten, afbeeldingen): blijf het even proberen, tot je zelf scrolt
    const t0 = performance.now(); let stop = false
    const off = () => { stop = true; removeEventListener('wheel', off); removeEventListener('touchstart', off) }
    addEventListener('wheel', off, { passive: true }); addEventListener('touchstart', off, { passive: true })
    const again = () => {
      if (stop || tabNow.current !== tab) return off()
      if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y)
      if (Math.abs(window.scrollY - y) <= 1 || performance.now() - t0 > 800) return off()
      requestAnimationFrame(again)
    }
    requestAnimationFrame(again)
  }, [tab])
  const [confetti, setConfetti] = useState(0)
  const overlay = Ui.overlay; const bar = Ui.bottomBar
  // 5.6: na "Reset naar standaard" opnieuw beginnen zoals bij het eerste gebruik: Dag, bovenaan
  const reset = Ui.resetSeq
  useEffect(() => { if (reset > 0) { setTab(0); scrollToTop() } }, [reset])
  // laag open: de pagina eronder blijft staan; een melding onderin mag hem niet bedekken
  useEffect(() => { if (!overlay) return; lockScroll(true); Ui.toastDismiss(); return () => lockScroll(false) }, [overlay != null])
  // 22 dec (wens van Techpainter): zodra je scrolt een wazig laagje achter de vaste tabbladen en het zoekveld; de hoogte van de tabbalk voor het zoekveld
  useEffect(() => {
    const onScroll = () => document.documentElement.classList.toggle('scrolled', window.scrollY > 40)
    const tabs = document.querySelector('.tabs') as HTMLElement | null
    // ook de onderkant van de tabbalk in de pagina (zonder scrollen), voor de zachte overgang bovenaan achter datum en tabs
    const frame = tabs?.closest('.frame') as HTMLElement | null
    const measure = () => {
      if (tabs == null) return
      const st = document.documentElement.style; st.setProperty('--tabs-h', tabs.offsetHeight + 'px')
      const head = frame?.querySelector(':scope > .datebar') as HTMLElement | null; if (head != null) st.setProperty('--head-h', head.offsetHeight + 'px')
      const qw = frame?.querySelector(':scope > .quote-wrap') as HTMLElement | null; st.setProperty('--quote-h', (qw?.offsetHeight ?? 0) + 'px')
      const prev = tabs.previousElementSibling as HTMLElement | null
      if (frame != null && prev != null) st.setProperty('--tabs-bottom', Math.round(prev.getBoundingClientRect().bottom - frame.getBoundingClientRect().top + (parseFloat(getComputedStyle(tabs).marginTop) || 0) + tabs.offsetHeight) + 'px')
    }
    const ro = tabs != null && 'ResizeObserver' in window ? new ResizeObserver(measure) : null
    const head = frame?.querySelector(':scope > .datebar') as HTMLElement | null
    const qwrap = frame?.querySelector(':scope > .quote-wrap') as HTMLElement | null
    if (tabs != null) { ro?.observe(tabs); if (frame != null) ro?.observe(frame); if (head != null) ro?.observe(head); if (qwrap != null) ro?.observe(qwrap); measure() }
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); ro?.disconnect() }
  }, [])
  // 22 dec (Techpainter, ook op Android): in Instellingen blijven datumregel en tabs niet staan, zodat je bovenaan de instellingen ziet
  // 30 dec (Techpainter, gelijk aan Android): ook in Instellingen volgens de keuze Tabs en bovenkant vastzetten (html.unpinned)
  useEffect(() => { document.documentElement.classList.toggle('in-settings', tab === 4) }, [tab])
  useEffect(() => { TopPin.apply() }, [])
  // 30 dec (Techpainter, gelijk aan Android): de zoekrij scrolt mee en blijft alleen staan zolang je zoekt (tekst in het veld of het veld actief)
  useEffect(() => {
    const upd = () => document.documentElement.classList.toggle('search-holds', searchHolds())
    const later = () => setTimeout(upd, 0)
    document.addEventListener('focusin', upd); document.addEventListener('focusout', later); document.addEventListener('input', upd, true)
    const t = setInterval(upd, 500)          // ook als een zoekterm van buitenaf leeg wordt (springen naar een resultaat, tabwissel)
    upd()
    return () => { document.removeEventListener('focusin', upd); document.removeEventListener('focusout', later); document.removeEventListener('input', upd, true); clearInterval(t) }
  }, [])
  // 22 dec: de hoogte van alleen de zoekrij (zonder de treffers eronder), zodat het laagje erachter niet meerekt als de treffers openklappen
  useEffect(() => {
    const st = document.documentElement.style
    const s = document.querySelector('.search-sticky') as HTMLElement | null
    if (s == null) { st.removeProperty('--srow-h'); return }
    const row = (s.querySelector('.searchadd-row') as HTMLElement | null) ?? s
    const set = () => st.setProperty('--srow-h', (row === s ? row.offsetHeight - 8 : row.offsetHeight) + 'px')
    set(); const ro = 'ResizeObserver' in window ? new ResizeObserver(set) : null; ro?.observe(row)
    return () => ro?.disconnect()
  }, [tab])
  // 13 dec (7.1): zoekbalken zijn nooit meer vastgepind (bleven in Firefox op macOS bovenaan hangen)
  // briefing 7: de regel "… gepauzeerd" opent Instellingen op de kaart Categorieën
  const go = Ui.goto
  useEffect(() => {
    if (go == null) return
    // 21 dec (versie 27): "habit:<id>" opent Habits, klapt de map open en laat zien waar de habit staat
    if (go.startsWith('habit:')) {
      const d = AppStore.dbRaw; const h = d.habit(go.slice(6)); if (!h) { Ui.goto = null; return }
      const f = d.folder(h.folderId ?? NEW_FOLDER); if (f) f.expanded = true
      setTab(1); Ui.fb = ''; Ui.openSwipe = null; Ui.commit()
      // Ui.goto pas leeg maken na het springen, anders ruimt de effect-opruiming de timer op
      const t = setTimeout(() => { Ui.goto = null; jumpTo(`[data-habit="${h.id}"]`) }, 120)
      return () => clearTimeout(t)
    }
    // 19 dec: "habits:<testid>" opent de tab Habits (gepauzeerde mappen); anders Instellingen
    const inHabits = go.startsWith('habits:'); const sel = inHabits ? go.slice(7) : go
    setTab(inHabits ? 1 : 4); Ui.fb = ''; Ui.openSwipe = null
    const t = setTimeout(() => { document.querySelector(`[data-testid="${sel}"]`)?.scrollIntoView({ block: 'center' }); Ui.goto = null }, 30)
    return () => clearTimeout(t)
  }, [go])
  const tabs = [tr('day'), tr('habits'), tr('inspiration'), tr('month')]
  const leave = () => { Ui.fb = ''; Ui.openSwipe = null }
  // 11 dec: achtergrond van de persoon die je vandaag uitprobeert; kaarten en balkjes krijgen dan de ingestelde doorzichtigheid
  const bgSrc = useBgSource(); const pal = usePal()
  // 31 dec (Techpainter, gelijk aan Android): de kaarten worden in hetzelfde tempo als de foto dicht of doorzichtig
  const shown = bgShown.value
  const frameStyle = bgSrc != null || shown > 0 ? cardVars(pal, AppStore.db.settings.bgCards, shown) : undefined
  return (
    <>
      <BgLayer pick={bgSrc} />
      <div class="frame" style={frameStyle} inert={overlay != null} aria-hidden={overlay != null ? 'true' : undefined}>
        <Header onDay={tab === 0} settingsOpen={tab === 4} onSettings={() => { if (tab === 4) SettingsPulse.value++; setTab(4); leave() }} onDateChange={() => { if (tab !== 0) { setTab(0); Ui.openSwipe = null } }} />
        <QuoteBox />
        <TabRow tabs={tabs} sel={tab} onSel={t => { setTab(t); leave() }} />
        <main>
          {tab === 0 && <ExportReminder />}
          {tab === 0 ? <TodayScreen onAllDone={() => setConfetti(c => c + 1)} /> : tab === 1 ? <InspoScreen /> : tab === 2 ? <PeopleScreen /> : tab === 3 ? <MonthScreen /> : <SettingsScreen />}
        </main>
        <div class={'frame-end' + (bar ? ' bar' : '')} />
      </div>
      {bar && <div class="bottombar"><div>{bar()}</div></div>}
      {overlay && <div class="overlay">{overlay()}</div>}
      <Snackbar raised={bar != null} />
      {confetti > 0 && <Confetti key={confetti} />}
      <PickerHost />
      <DataHost />
    </>
  )
}

/** Bovenbalk: links de gekozen dag, rechts de quoteknop en het tandwiel naar Instellingen (beide 48). */
function Header({ onDay, settingsOpen, onSettings, onDateChange }: { onDay: boolean; settingsOpen: boolean; onSettings: () => void; onDateChange: () => void }) {
  const db = AppStore.db; const open = db.settings.quotes
  // 31 dec (wens van Techpainter, gelijk aan Android): de theatermaskers wisselen tussen Mezelf en de laatste persoon. In Dag wisselt de dag
  // zelf (Apple TV-stijl); in een ander tabblad zie je je dag niet, dus zegt een korte melding wat er gebeurde. Leef als geldt alleen vandaag.
  const now = today(); const last = db.lastPerson(); const on = db.overridePerson(now) != null
  const otherDay = onDay && Ui.selDate() !== now
  const tapMasks = () => {
    const d = AppStore.dbRaw; const lp = d.lastPerson(); if (lp == null) return
    if (otherDay) { Ui.fb = tr('ov_today_only'); return }
    if (TvSwap.busy) return
    const isOn = d.overridePerson(now) != null
    if (onDay) { TvSwap.run(() => { if (isOn) d.endOverride(); else d.startOverride(lp.id, now) }); return }
    OvClock.at = Date.now()
    if (isOn) { d.endOverride(); Ui.fb = tr('ov_toast_off') } else { d.startOverride(lp.id, now); Ui.fb = tr('ov_toast_on_0', lp.shortName(d.lang)) }
    Ui.commit()
  }
  return (
    <DateBar onChange={() => { Ui.fb = ''; onDateChange() }} trailing={
      <>
        <MasksButton last={last} on={on} otherDay={otherDay} onTap={tapMasks} />
        <button type="button" class="iconbtn" aria-label={tr('quotes')} aria-pressed={open} onClick={() => { db.settings.quotes = !open; Ui.commit() }}>
          <QuoteIcon color={open ? 'var(--sage)' : 'var(--ink)'} />
        </button>
        <button type="button" class="iconbtn" aria-label={tr('settings')} aria-current={settingsOpen ? 'page' : undefined} onClick={onSettings}>
          <SvgPaths paths={GEAR} size={26} color={settingsOpen ? 'var(--sage)' : 'var(--ink)'} stroke={settingsOpen ? 2.4 : 2.1} />
        </button>
      </>
    } />
  )
}

/* ---------------- quote ---------------- */

function epochDay(): number { const [y, m, d] = parseKey(today()); return Math.floor(Date.UTC(y, m - 1, d) / 86400000) }

/** Quote van de dag, alleen als hij via de quoteknop aan staat (klapt open en dicht met dezelfde overgang, zonder na te veren). Een tik toont een andere quote. */
function QuoteBox() {
  const lang = AppStore.db.lang; const on = AppStore.db.settings.quotes
  const all = Quotes.all()
  const [idx, setIdx] = useState(() => Quotes.ofDay(all.length, epochDay()))
  // 5.8 (punt 16): eerst de huidige quote helemaal uitfaden, pas daarna de volgende infaden (nooit twee tegelijk zichtbaar)
  const [phase, setPhase] = useState<'shown' | 'out' | 'in'>('shown')
  const swap = () => { setIdx(i => Quotes.next(all.length, i)); setPhase('in'); requestAnimationFrame(() => requestAnimationFrame(() => setPhase('shown'))) }
  // fixes 44: elke tik geeft een nieuwe quote; een tik tijdens het uitfaden wisselt meteen (geen tik gaat verloren)
  const nextQuote = () => {
    if (reducedMotion()) { setIdx(i => Quotes.next(all.length, i)); return }
    if (phase === 'out') { swap(); return }
    setPhase('out')
  }
  const onFadeEnd = (e: TransitionEvent) => {
    if (e.target !== e.currentTarget || e.propertyName !== 'opacity') return
    if (phase === 'out') swap()
  }
  const ref = useRef<HTMLDivElement>(null)
  // fixes K2: de kaart is zo hoog als de quote (geen lege ruimte); bij wisselen gaat de hoogte vloeiend mee
  const card = useRef<HTMLDivElement>(null); const lastH = useRef(0)
  const [mounted, setMounted] = useState(on)
  // 21 dec (versie 27, Techpainter): elke keer dat je de quote openklapt, staat er een nieuwe (bij het starten blijft de quote van de dag)
  const wasOn = useRef(on)
  useEffect(() => {
    if (on) setMounted(true)
    if (on && !wasOn.current) setIdx(i => Quotes.next(all.length, i))
    wasOn.current = on
  }, [on])
  // 14 dec (5): pas een frame na het plaatsen openen, zodat openen dezelfde overgang krijgt als sluiten (spiegelbeeld)
  const [vis, setVis] = useState(on)
  useEffect(() => {
    if (!on) { setVis(false); return }
    if (!mounted) return
    let r2 = 0; const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setVis(true)) })
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2) }
  }, [on, mounted])
  useLayoutEffect(() => {
    // 22 dec (wens van Techpainter, ook op Android): het vak heeft een vaste, niet te grote hoogte (de tabs eronder gaan niet meer op en
    // neer); een lange quote krijgt een iets kleinere letter zodat hij in drie regels past, en anders vier regels in een nog kleinere letter
    const el = card.current; lastH.current = el?.offsetHeight ?? 0; if (!el) return
    const t = el.querySelector<HTMLElement>('.quote-text'); if (!t) return
    // 22 dec (Techpainter: een lange quote paste niet en de auteur viel weg): op de hoogte van het hele vak, met de auteur erbij
    const inner = el.querySelector<HTMLElement>('.quote-in') ?? t
    const fits = (v: number) => { t.style.fontSize = v + 'px'; t.style.lineHeight = (v * 1.35) + 'px'; return inner.offsetHeight <= el.clientHeight - 24 + 1 }
    let v = 17; while (v > 9.5 && !fits(v)) v -= 0.5
  }, [idx, lang, mounted])
  if (all.length === 0) return null
  const q = all[Math.min(Math.max(idx, 0), all.length - 1)]
  return (
    <div class={'quote-wrap' + (on && vis ? ' open' : '')} aria-hidden={!on}
      onTransitionEnd={e => { if (e.target === e.currentTarget && e.propertyName === 'grid-template-rows' && !on) setMounted(false) }}>
      <div>
        <div ref={ref}>
          {mounted && (
            <div class="quote" role="button" tabIndex={on ? 0 : -1} aria-live="polite" aria-description={tr('another_quote')} ref={card}
              onClick={nextQuote} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextQuote() } }}>
              <div class="quote-txt">
                <div class={'quote-in ' + phase} onTransitionEnd={onFadeEnd}>
                  <div class="quote-text">{'“' + q.text(lang) + '”'}</div>
                  <div class="quote-by">{'— ' + q.by(lang)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------------- tabbladen ---------------- */

interface Circle { draw: number; alpha: number; scale: number }
/** 5.5: handgetekende cirkel om een tabnaam: tekenen (±430 ms), even zichtbaar, dan vervagen; samen ±1 s. */
function useTabCircle(): Circle {
  const [st, setSt] = useState<Circle>({ draw: 0, alpha: 0, scale: 1 })
  const seq = Ui.circleSeq
  useEffect(() => {
    if (seq === 0) return
    if (reducedMotion()) { setSt({ draw: 1, alpha: 1, scale: 1 }); const t = setTimeout(() => setSt({ draw: 0, alpha: 0, scale: 1 }), 600); return () => clearTimeout(t) }
    let raf = 0; const t0 = performance.now()
    const ease = (x: number) => { // FastOutSlowIn (cubic-bezier .4,0,.2,1), benaderd
      let lo = 0, hi = 1; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; const bx = 3 * m * (1 - m) * (1 - m) * .4 + 3 * m * m * (1 - m) * .2 + m * m * m; if (bx < x) lo = m; else hi = m }
      const m = (lo + hi) / 2; return 3 * m * m * (1 - m) + m * m * m
    }
    const step = () => {
      const ms = performance.now() - t0
      if (ms >= 950) { setSt({ draw: 0, alpha: 0, scale: 1 }); return }
      setSt({ draw: ease(Math.min(1, ms / 430)), scale: 1 + 0.1 * Math.sin(Math.PI * Math.min(1, ms / 730)), alpha: ms < 730 ? 1 : Math.max(0, 1 - (ms - 730) / 220) })
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf)
  }, [seq])
  return st
}
/** De licht onregelmatige ovaal om een woord van [w]×[h] (iets meer dan rond: de pen sluit met een kleine overlap). */
function circlePath(w: number, h: number): { d: string; rx: number; ry: number } {
  const rx = w / 2 + 5, ry = h / 2 + 2, n = 64, start = -140 * Math.PI / 180, sweep = 380 * Math.PI / 180
  let d = ''
  for (let k = 0; k <= n; k++) {
    const t = k / n, a = start + sweep * t, wob = 1 + 0.035 * Math.sin(3 * a + 0.6) + 0.05 * t
    d += `${k === 0 ? 'M' : 'L'}${(rx * wob * Math.cos(a)).toFixed(2)} ${(ry * wob * Math.sin(a)).toFixed(2)}`
  }
  return { d, rx, ry }
}

/**
 * 5.0: tabbladen in onderstreepstijl. Alle labels in dezelfde warme kleur; het actieve tabblad heeft een kort blauw balkje (schuift mee,
 * 200 ms) en een iets zwaarder gewicht. "Inspiratie" is 1,3× zo breed. Past het niet, dan eerst kleinere tussenruimtes, dan kleinere letters.
 */
/** 22 dec (Techpainter): ruimte tussen de rand van de tabbalk en het eerste en laatste tabblad */
const TABS_SIDE = 0

function TabRow({ tabs, sel, onSel }: { tabs: string[]; sel: number; onSel: (i: number) => void }) {
  const row = useRef<HTMLDivElement>(null); const tabEls = useRef<(HTMLButtonElement | null)[]>([])
  const labels = useRef<(HTMLSpanElement | null)[]>([])
  const [fit, setFit] = useState({ sp: 16, pad: 8 }); const [barX, setBarX] = useState<number | null>(null); const anim = useRef(false)
  const circle = useTabCircle(); const circleTab = Ui.circleTab
  useLayoutEffect(() => {
    const measure = () => {
      const avail = (row.current?.clientWidth ?? 0) - 2 - 2 * TABS_SIDE; if (avail <= 0) return
      // gemeten met het zwaarste gewicht (actief), zodat geen enkel tabblad afgekapt wordt
      // 20 dec (versie 26, Techpainter): vet en iets groter (15 in plaats van 14); past het niet, dan wordt het stap voor stap kleiner
      // 22 dec (Techpainter): vier even brede tabbladen, de tekst hoogstens 16 en zo nodig kleiner, zodat elke naam in zijn tabblad past
      const fits = (sp: number, pad: number) => tabs.every(t => textWidth(t, sp, 600) + pad * 2 <= avail / tabs.length)
      // eerst kleinere letters (tot 12), zodat er ruimte tussen de namen blijft; pas daarna minder ruimte en nog kleinere letters
      let sp = 16, pad = 8
      while (sp > 12 && !fits(sp, pad)) sp -= 0.5
      while (pad > 2 && !fits(sp, pad)) pad -= 1
      while (sp > 9 && !fits(sp, pad)) sp -= 0.5
      setFit(f => (f.sp === sp && f.pad === pad ? f : { sp, pad }))
    }
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null; if (row.current) ro?.observe(row.current)
    return () => ro?.disconnect()
  }, [tabs.join('|')])
  useLayoutEffect(() => {
    // Instellingen (geen tabblad): het balkje blijft waar het was
    const place = () => { const el = sel < tabs.length ? tabEls.current[sel] : null; if (el) setBarX(el.offsetLeft + el.offsetWidth / 2) }
    place()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null; if (row.current) ro?.observe(row.current)
    return () => ro?.disconnect()
  }, [sel, fit, tabs.join('|')])
  useEffect(() => { if (barX != null) { const t = setTimeout(() => { anim.current = true }, 50); return () => clearTimeout(t) } }, [barX != null])
  return (
    <div ref={row} class="tabs" role="tablist">
      {tabs.map((label, i) => {
        const chosen = i === sel; const mine = circleTab === i && circle.alpha > 0
        const lab = labels.current[i]; const cp = mine && lab ? circlePath(lab.offsetWidth - 2 * fit.pad, lab.offsetHeight) : null
        return (
          <button key={i} ref={el => { tabEls.current[i] = el }} type="button" role="tab" aria-selected={chosen} class="tab" style={{ flexGrow: 1, flexBasis: 0 }}
            data-testid={i === 0 ? 'tab-dag' : i === 1 ? 'tab-habits' : undefined} onClick={() => onSel(i)}>
            <span ref={el => { labels.current[i] = el }} class="tab-label"
              style={{ fontSize: fit.sp, fontWeight: 700, color: chosen ? 'var(--sage)' : undefined, padding: `0 ${fit.pad}px`, transform: mine ? `scale(${circle.scale})` : undefined }}>
              {label}
              {cp && lab && (
                <svg class="tab-circle" width={cp.rx * 2.4} height={cp.ry * 2.4} style={{ left: lab.offsetWidth / 2 - cp.rx * 1.2, top: lab.offsetHeight / 2 - cp.ry * 1.2 }}
                  viewBox={`${-cp.rx * 1.2} ${-cp.ry * 1.2} ${cp.rx * 2.4} ${cp.ry * 2.4}`} aria-hidden="true">
                  <path d={cp.d} fill="none" stroke="var(--green)" stroke-width={2} stroke-linecap="round" stroke-linejoin="round" pathLength={1}
                    stroke-dasharray={`${circle.draw} 2`} opacity={circle.alpha} />
                </svg>
              )}
            </span>
          </button>
        )
      })}
      {barX != null && sel < tabs.length && <div class={'tab-bar' + (anim.current ? ' anim' : '')} style={{ transform: `translateX(${barX - 21}px)` }} />}
    </div>
  )
}

/* ---------------- meldingen ---------------- */

/** Melding onderin (Snackbar) met eventueel een actie ("Ongedaan maken"). Ui.toast(...) zet hem neer. */
function Snackbar({ raised }: { raised: boolean }) {
  // 13 dec (5): rustiger in en uit; bij het verdwijnen blijft hij staan tot de fade klaar is (en is dan niet meer aan te tikken)
  const t = Ui.toastState
  const [shown, setShown] = useState(t); const [out, setOut] = useState(false)
  useEffect(() => {
    if (t) { setShown(t); setOut(false); return }
    if (!shown) return
    setOut(true); const id = setTimeout(() => { setShown(null); setOut(false) }, reducedMotion() ? 0 : SNACK_OUT_MS)
    return () => clearTimeout(id)
  }, [t])
  const v = t ?? shown; if (!v) return null
  return (
    <div class="snackbar-host" style={raised ? { bottom: 70 } : undefined}>
      <div key={v.seq} class={'snackbar' + (out ? ' out' : '')} role="status" aria-live="polite" inert={out}>
        <div class="snackbar-text">{v.text}</div>
        {v.action && <button type="button" class="snackbar-action" onClick={() => Ui.toastAction()}>{v.action}</button>}
      </div>
    </div>
  )
}
const SNACK_OUT_MS = 420

/** Kleine viering als alles van vandaag gedaan is (110 beelden). Niet bij "animaties verwijderen". */
function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null); const p = usePal(); const [done, setDone] = useState(reducedMotion())
  useEffect(() => {
    const cv = ref.current; if (!cv || done) return
    const dpr = window.devicePixelRatio || 1; const w = window.innerWidth, h = window.innerHeight
    cv.width = w * dpr; cv.height = h * dpr
    const ctx = cv.getContext('2d')!; ctx.scale(dpr, dpr)
    const k = 1 / 2.625                                                            // Android-pixels → dp
    const bits = Array.from({ length: 70 }, (_, i) => ({ x: w / 2, y: h * .35, vx: (Math.random() - .5) * 24 * k, vy: (-Math.random() * 20 - 6) * k,
      s: (10 + Math.random() * 12) * k, r: Math.random() * 6, c: p.confetti[i % 5] }))
    let f = 0, raf = 0
    const step = () => {
      ctx.clearRect(0, 0, w, h)
      for (const b of bits) {
        b.vy += .7 * k; b.x += b.vx; b.y += b.vy; b.r += .2
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s * .6); ctx.restore()
      }
      if (++f < 110) raf = requestAnimationFrame(step); else setDone(true)
    }
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf)
  }, [])
  return done ? null : <canvas ref={ref} class="confetti" aria-hidden="true" />
}

const pad2 = (n: number) => String(n).padStart(2, '0')
/** Uren en minuten als twee keuzelijsten (op de iPhone draaiwieltjes); altijd 24-uurs, net als op Android. */
function TimeWheels({ value, onValue }: { value: string; onValue: (v: string) => void }) {
  const [h, m] = value.split(':')
  const sel = { fontSize: 26, fontWeight: 600, padding: '8px 10px', minWidth: 84, textAlign: 'center' as const, border: 'var(--bw) solid var(--line)', borderRadius: 10,
    background: 'var(--bg)', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }
  return (
    <div class="row" data-testid="tijdkiezer" style={{ justifyContent: 'center', gap: 8, padding: '4px 0' }}>
      <select aria-label={webText('hours')} value={h} style={sel} onChange={e => onValue(`${(e.currentTarget as HTMLSelectElement).value}:${m}`)}>
        {Array.from({ length: 24 }, (_, i) => <option key={i} value={pad2(i)}>{pad2(i)}</option>)}
      </select>
      <span style={{ fontSize: 26, fontWeight: 600, color: 'var(--ink)' }}>:</span>
      <select aria-label={webText('minutes')} value={m} style={sel} onChange={e => onValue(`${h}:${(e.currentTarget as HTMLSelectElement).value}`)}>
        {Array.from({ length: 60 }, (_, i) => <option key={i} value={pad2(i)}>{pad2(i)}</option>)}
      </select>
    </div>
  )
}

/** Terugval voor de tijd- en datumkiezer als de browser geen eigen kiezer kan openen. */
function PickerHost() {
  const [ask, setAsk] = useState<{ kind: 'time' | 'date'; value: string; onPick: (v: string) => void; anchor?: DOMRect | null } | null>(null)
  const [v, setV] = useState('')
  useEffect(() => { pickerFallback.ask = a => { setAsk(a); setV(a?.value ?? '') }; return () => { pickerFallback.ask = null } }, [])
  if (!ask) return null
  if (ask.kind === 'date') return <DatePopover value={ask.value} anchor={ask.anchor ?? null} onPick={ask.onPick} onClose={() => setAsk(null)} />
  const ok = () => { if (v) ask.onPick(v); setAsk(null) }
  return (
    <Dialog onDismiss={() => setAsk(null)} buttons={<><TextBtn text={tr('cancel')} onClick={() => setAsk(null)} /><TextBtn text={tr('choose')} onClick={ok} /></>}>
      {ask.kind === 'time' ? <TimeWheels value={v} onValue={setV} /> : (
        <input type={ask.kind} value={v} autoFocus onInput={e => setV((e.currentTarget as HTMLInputElement).value)}
          style={{ fontSize: 22, padding: 8, width: '100%', border: 'var(--bw) solid var(--line)', borderRadius: 8, background: 'var(--bg)', color: 'var(--ink)' }} />
      )}
    </Dialog>
  )
}
