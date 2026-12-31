/*
 * Instellingen (ScreenSettings.kt), achter het tandwiel. 5.9 (briefing 7, 7a, 7b): titel, Categorieën, Weergave, Dagplanning,
 * Lettertype dagplanning, Taal, Herinneringen in je agenda, Geluid, Exporteren en importeren, Personen, Standaardinhoud,
 * Opruimen en Opnieuw beginnen. Kaarten in één vormgeving; keuzes als pillen; bevestigingen als onderblad (BottomSheet).
 * Op het web bestaan geen meldingen: daarom het agendabestand en alleen "Geluid bij afvinken".
 */
import { useEffect, useRef, useState } from 'preact/hooks'
import { signal } from '@preact/signals'
import { Expand } from './month-card'
import { AppStore, Ui } from '../state'
import { Planner } from '../core/planner'
import { tr, trn } from '../core/i18n'
import { Btn, SwitchLine, TopPin, LanguageDropdown, BottomSheet, PillGroup, SvgPaths, DayTokens, dayFontFamily,
  SUN, MOON, MONITOR, CHEVRON_DOWN, Feedback } from '../ui'
import { CHANGELOG, changeItems } from '../core/changelog'
import { I18n } from '../core/i18n'
import { webVersionLabel, webText, lastCalendar, saveCalendar, dayFontScale } from './settings-parts'
import { startExport, startImport } from './export-flow'
import { Calendar } from '../core/calendar'
import { AgendaStore } from '../ui/agendastore'
import { today } from '../core/dates'
import { BG_CARDS_MAX, BG_DEFAULTS, BG_STEP, clampPct } from '../core/backgrounds'
import { Photos, photoVersion } from '../core/photos'
import { APP_BG, clearBgChoice, clearBgHidden, useBgSource } from '../ui/bglayer'
import { alpha, usePal } from '../ui/theme'
import { BgEditor, emptyDraft, saveDraft } from './bg-editor'
import { CLEAN_CHOICES, DEFAULT_CHOICE, cleanStats, runCleanup, type CleanChoice, type CleanKind } from '../core/cleanup'
import { applyImport, ownCounts, planImport, type PersonsFile } from '../core/persons-share'
import type { ComponentChildren } from 'preact'

export function SettingsScreen() {
  // briefing 8: vaste volgorde in groepen; elke groepskop is een kop (h2), de kaarten eronder h3
  const [log, setLog] = useState(false)
  return (
    <>
      {/* U3 (11 dec): geen zichtbare dubbele titel (het tandwiel staat al aan); de kop blijft voor de schermlezer */}
      <h1 class="sr">{tr('settings')}</h1>
      <Group title={tr('settings_group_language')} summary={langName(AppStore.db.lang)} testId="groep-taal">
        <SCard>
          <LanguageDropdown row current={AppStore.db.lang} onPick={l => { AppStore.db.setLang(l); Ui.commit() }} />
        </SCard>
        {/* 19 dec (wens van Techpainter): geen categorieën meer; pauzeren gaat per map in Habits */}
      </Group>
      <Group title={tr('settings_group_appearance')} summary={tr(AppStore.db.settings.theme === 'light' ? 'light' : AppStore.db.settings.theme === 'dark' ? 'dark' : 'auto')} testId="groep-weergave"><AppearanceCard /></Group>
      <Group title={tr('settings_group_day')} summary={tr('sg_sum_day2')} testId="groep-dag">
        {/* U4 (11 dec): Dag is één kaart; Dagplanning en Lettertype staan erin zonder scheiding. 22 dec: het geluid staat bij Meldingen */}
        <div class="scard scard-merged">
          <DayPlannerCard />
          <FontCard />
          {/* 14 dec (Dag 5): de uitleg over slepen staat in Dag maar één keer; daarna hier */}
          <SCard title={tr('day_help_title')} testId="dag-uitleg"><p class="scard-text" style={{ margin: 0 }}>{tr('tap_a_header_to_fold_or')}</p></SCard>
        </div>
      </Group>
      {/* 22 dec (ontwerp van Techpainter, gelijk aan Android): Meldingen (herinneringen en geluiden) en Agenda als twee aparte groepen */}
      <Group title={tr('settings_group_notifications')} summary={tr('sg_sum_notif2')} testId="groep-meldingen">
        <NotifPrefsCard />
        <CalendarCard />
      </Group>
      <Group title={tr('settings_group_calendar')} summary={tr('sg_sum_calendar')} testId="groep-agenda">
        <AgendaImportCard />
      </Group>
      {/* 14 dec (6.1): Transparantie & achtergrond staat onder Meldingen, zonder voorbeeld */}
      <Group title={tr('bg_card_title')} summary={tr('sg_sum_bg')} testId="groep-achtergrond"><TransparencyCard /></Group>
      <Group title={tr('settings_group_data')} summary={tr('sg_sum_data')} testId="groep-gegevens">
        <DataCard />
        <PersonsCard />
        <CleanupCard />
      </Group>
      <Group title={tr('settings_group_reset')} summary={tr('sg_sum_reset')} testId="groep-herstellen">
        <DefaultContentCard />
        <StartOverCard />
      </Group>
      {/* 21 dec (versie 27, Techpainter): tik op de versie = wat er nieuw is */}
      <button type="button" class="version-btn" aria-label={tr('changelog_open')} data-testid="versie" onClick={() => setLog(true)}>{'CrossHabit ' + webVersionLabel(AppStore.db.lang)}</button>
      {log && <ChangelogSheet onClose={() => setLog(false)} />}
    </>
  )
}

/** 19 dec (versie 25): groepen die je zelden gebruikt ([fold]: Meldingen, Gegevensbeheer, Herstellen) zijn inklapbaar en staan standaard dicht. */
/** 20 dec (versie 26, Techpainter): welke groep open staat; er staat er hoogstens één open, zo blijft Instellingen kort. */
const OpenGroup = signal<string | null>(null)
/** 22 dec: verhoogt bij een tweede tik op het tandwiel; de groepen veren dan kort naar voren. */
export const SettingsPulse = signal(0)
const GROUP_ICONS: Record<string, string[]> = {
  'groep-taal': ['M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z', 'M3.5 12h17', 'M12 3c2.6 2.8 2.6 15.2 0 18', 'M12 3c-2.6 2.8-2.6 15.2 0 18'],
  'groep-weergave': ['M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5a6.2 6.2 0 0 0 10.1 10.1z'],
  'groep-dag': ['M6.5 5.5h11a2.5 2.5 0 0 1 2.5 2.5v9.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5V8a2.5 2.5 0 0 1 2.5-2.5z', 'M4 10.2h16', 'M8.5 3.5v4M15.5 3.5v4'],
  'groep-agenda': ['M6.5 5.5h11a2.5 2.5 0 0 1 2.5 2.5v9.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5V8a2.5 2.5 0 0 1 2.5-2.5z', 'M4 10.2h16', 'M8.5 3.5v3.5', 'M15.5 3.5v3.5'],
  'groep-meldingen': ['M6.2 16.5V11a5.8 5.8 0 0 1 11.6 0v5.5l1.6 2H4.6z', 'M10 20.5a2 2 0 0 0 4 0'],
  'groep-achtergrond': ['M6 5h12a2.5 2.5 0 0 1 2.5 2.5v9A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5v-9A2.5 2.5 0 0 1 6 5z', 'M9 8.6a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 0 0 0-3.2z', 'M4.5 17l4.6-4.4 3 3 2.6-2.6 4.6 4.4'],
  'groep-gegevens': ['M12 3.6c3.9 0 7 1.2 7 2.6s-3.1 2.6-7 2.6-7-1.2-7-2.6 3.1-2.6 7-2.6z', 'M5 6.2v11.6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6.2', 'M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6'],
  'groep-herstellen': ['M4.6 12a7.4 7.4 0 1 0 2.2-5.2', 'M4.6 4.4v3.8h3.8'],
}
/**
 * 20 dec (versie 26, Techpainter): elke groep is een kaart met icoon, titel en een korte regel over wat erin zit, en het v-tje van de
 * habitkaart. Alle groepen zijn inklapbaar; er staat er één tegelijk open. De kaarten in een groep staan zonder eigen vlak onder elkaar.
 */
function Group({ title, summary, danger = false, testId, children }: { title: string; summary?: string; danger?: boolean; testId: string; fold?: boolean; children?: ComponentChildren }) {
  const open = OpenGroup.value === testId
  // 22 dec: alleen veren na een tweede tik op het tandwiel terwijl Instellingen al open is (niet bij binnenkomen)
  const el = useRef<HTMLElement>(null); const seen = useRef(SettingsPulse.value); const pulse = SettingsPulse.value
  useEffect(() => {
    if (pulse === seen.current) return
    seen.current = pulse; const e = el.current; if (!e) return
    e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump')
    const t = setTimeout(() => e.classList.remove('bump'), 900); return () => clearTimeout(t)
  }, [pulse])
  return (
    <section ref={el} class={'sgroup' + (danger ? ' danger' : '') + (open ? ' open' : '')} data-testid={testId} aria-label={title}
      style={{ animationDelay: (Object.keys(GROUP_ICONS).indexOf(testId) * 45) + 'ms' }}>
      <h2 class="sgroup-title">
        <button type="button" class="sgroup-fold" aria-expanded={open} data-testid={testId + '-kop'} onClick={() => { OpenGroup.value = open ? null : testId }}>
          <span class="sgroup-ic" aria-hidden="true"><SvgPaths paths={GROUP_ICONS[testId] ?? []} size={20} color="currentColor" stroke={1.8} /></span>
          <span class="sgroup-txt"><span class="sgroup-name">{title}</span>{summary != null && summary !== '' && <span class="sgroup-sum">{summary}</span>}</span>
          <span class="sgroup-chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></span>
        </button>
      </h2>
      <Expand open={open}><div class="sgroup-body">{children}</div></Expand>
    </section>
  )
}

/** Kaart: titel (rood bij [danger]) als die iets toevoegt aan de groepskop, optionele uitleg (één zin), inhoud. */
function SCard({ title, text, danger = false, testId, compact = false, small = false, children }: { title?: string; text?: string; danger?: boolean; testId?: string; compact?: boolean; small?: boolean; children?: ComponentChildren }) {
  return (
    <section class={'scard' + (compact ? ' scard-compact' : '')} data-testid={testId}>
      {title != null && <h3 class={'scard-title' + (danger ? ' danger' : '') + (small ? ' small' : '')}>{title}</h3>}
      {text != null && <p class="scard-text">{text}</p>}
      {children}
    </section>
  )
}

/* ---------------- Weergave, Dagplanning, Lettertype ---------------- */

function AppearanceCard() {
  const s = AppStore.db.settings
  const [pinned, setPinned] = useState(TopPin.on())
  return (
    <SCard>
      <PillGroup label={tr('appearance')} testId="weergave" value={s.theme === 'light' || s.theme === 'dark' ? s.theme : 'auto'}
        options={[{ value: 'light', text: tr('light'), icon: SUN }, { value: 'dark', text: tr('dark'), icon: MOON }, { value: 'auto', text: tr('auto'), icon: MONITOR }]}
        onPick={v => { s.theme = v; Ui.commit() }} />
      {/* briefing 6: alleen bij Auto de korte uitleg */}
      {s.theme !== 'light' && s.theme !== 'dark' && <p class="scard-text" style={{ margin: '10px 0 0' }}>{tr('theme_follows')}</p>}
      {/* 30 dec (wens van Techpainter, gelijk aan Android): zelf kiezen of het bovenste blok bij scrollen blijft staan (per apparaat) */}
      <div style={{ marginTop: 14 }} data-testid="vastzetten">
        <SwitchLine title={tr('sticky_top')} desc={tr('sticky_top_hint')} checked={pinned} onChange={v => { TopPin.set(v); setPinned(v) }} />
      </div>
    </SCard>
  )
}

/**
 * 11 dec: "Transparantie & achtergrond". Twee losse schuifjes (kaarten en balkjes 0-60 %, achtergrondafbeelding 0-100 %, stappen van 5),
 * meteen toegepast en bewaard, met "Herstel standaardwaarden" (14 dec: zonder voorbeeld). Alleen de vlakken worden doorzichtig, nooit tekst.
 */
function TransparencyCard() {
  const s = AppStore.db.settings
  const set = (k: 'bgCards' | 'bgImage', v: number) => { AppStore.dbRaw.settings[k] = v; Ui.commit() }
  return (
    <SCard testId="transparantie" compact>
      {/* 22 dec (wens van Techpainter): klein vierkant voorbeeld: een hoekje van een habit in Dag over de achtergrond, met de schuifjes van hieronder */}
      <div class="row" style={{ alignItems: 'center', gap: 14, marginBottom: 12 }}>
        <div class="grow" style={{ minWidth: 0 }}>
          <p class="scard-text" style={{ margin: 0 }}>{tr('bg_card_sub')}</p>
          <p class="scard-text" style={{ margin: '6px 0 0', fontSize: 12.5 }}>{tr('bg_preview_desc')}</p>
        </div>
        <BgPreview />
      </div>
      <PctSlider id="bg-cards" label={tr('bg_cards_label')} desc={tr('bg_cards_desc')} value={s.bgCards} max={BG_CARDS_MAX} onValue={v => set('bgCards', v)} />
      <PctSlider id="bg-image" label={tr('bg_image_label')} desc={tr('bg_image_desc')} value={s.bgImage} max={100} onValue={v => set('bgImage', v)} />
      {/* 21 dec (versie 27): gekleurde habits, personen en mapchips volgen "Kaarten en balkjes"; geen aparte schuif meer */}
      {/* 14 dec (6.3): eigen achtergrondafbeelding met een staand (telefoon) en liggend (computer) kader */}
      {/* 21 dec (versie 27, Techpainter): compacter: klein vak met titel en uitleg ernaast, de opmerking klein eronder, herstelknop niet schermbreed */}
      <AppBgRow />
      <p class="scard-text bg-note">{tr('bg_when_note')}</p>
      <Btn text={tr('bg_reset')} class="small bg-reset" testId="transparantie-herstel" onClick={() => {
        const d = AppStore.dbRaw.settings; d.bgCards = BG_DEFAULTS.cards; d.bgImage = BG_DEFAULTS.image; Ui.commit()
      }} />
    </SCard>
  )
}

/** 14 dec (6.3): de app-achtergrond; meteen bewaard. Zonder foto (of persoon met beeld) geen achtergrond. */
function AppBgRow() {
  void photoVersion.value
  return <BgEditor owner={APP_BG} draft={emptyDraft(APP_BG, null)} onChange={d => void saveDraft(APP_BG, d, null)} labels={[tr('bg_app_label')]}
    title={tr('bg_app_title')} hint={tr('bg_hint_app')} testId="app-achtergrond" allLink={false} />
}

/** 22 dec: het voorbeeldvierkantje (92 x 92): de achtergrond zoals nu (of een ruitjespatroon zonder foto) en daarop het hoekje van een habit. */
function BgPreview() {
  const s = AppStore.db.settings; const p = usePal(); const pick = useBgSource()
  const a = Math.max(0, Math.min(1, 1 - s.bgCards / 100))
  const h = AppStore.db.habits.find(x => x.active && x.icon) ?? AppStore.db.habits[0]
  return (
    <div class="bgprev" role="img" aria-label={tr('bg_preview')} data-testid="transparantie-voorbeeld">
      {pick != null ? <img src={pick.src} alt="" style={{ objectPosition: pick.pos, opacity: s.bgImage / 100 }} /> : <div class="bgprev-check" />}
      <div class="bgprev-card" style={{ background: `linear-gradient(180deg, var(--sheen-hi), var(--plain-lo)), ${alpha(p.surface, a)}` }}>
        {h?.icon && <span class="bgprev-ic">{h.icon}</span>}
        <span class="bgprev-name">{h != null ? h.name(AppStore.db.lang) : tr('bg_preview')}</span>
      </div>
    </div>
  )
}

/** Schuifje in stappen van 5 % met het percentage ernaast. */
function PctSlider({ id, label, desc, value, max, onValue }: { id: string; label: string; desc: string; value: number; max: number; onValue: (v: number) => void }) {
  return (
    <div class="pct" style={{ marginBottom: 14 }}>
      <div class="row" style={{ alignItems: 'baseline' }}>
        <label for={id} class="grow" style={{ fontWeight: 600, color: 'var(--ink)', fontSize: 15 }}>{label}</label>
        <span aria-hidden="true" style={{ color: 'var(--ink)', fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 15 }}>{value}%</span>
      </div>
      <p class="scard-text" id={id + '-d'} style={{ margin: '0 0 4px' }}>{desc}</p>
      <input id={id} type="range" min={0} max={max} step={BG_STEP} value={value} aria-describedby={id + '-d'} aria-valuetext={value + '%'} data-testid={id}
        onInput={e => onValue(clampPct(Number((e.currentTarget as HTMLInputElement).value), 0, max))} />
    </div>
  )
}

function DayPlannerCard() {
  const s = AppStore.db.settings
  return (
    <SCard title={tr('day_planner')}>
      <PillGroup label={tr('day_planner')} testId="dagweergave" value={s.dayView === 'large' ? 'large' : 'compact'}
        options={[{ value: 'compact', text: tr('view_compact') }, { value: 'large', text: tr('view_large') }]}
        onPick={v => { s.dayView = v; Ui.commit() }} />
      <p class="scard-text" style={{ margin: '10px 0 0' }}>{tr('only_for_the_day_tab')}</p>
    </SCard>
  )
}

function FontCard() {
  const s = AppStore.db.settings; const font = s.dayFont === 'hand' ? 'hand' : 'standard'
  const base = DayTokens.of(s.dayView).nameSp; const size = base * dayFontScale(font)
  return (
    <SCard title={tr('day_planner_font')}>
      <PillGroup label={tr('day_planner_font')} testId="lettertype" value={font}
        options={[{ value: 'standard', text: tr('font_standard'), testId: 'lettertype-standard' }, { value: 'hand', text: tr('font_handwritten'), testId: 'lettertype-hand' }]}
        onPick={v => { s.dayFont = v; Ui.commit() }} />
      {/* 14 dec (6.2): vaste hoogte (die van de grootste variant), zodat de kaart niet korter of langer wordt bij het wisselen */}
      <div class="font-sample" data-testid="lettertype-voorbeeld" aria-hidden="true"
        style={{ fontFamily: dayFontFamily(font), fontSize: size, fontWeight: font === 'hand' ? 600 : 400, height: Math.ceil(base * 1.25) + 12 }}>{tr('font_sample')}</div>
    </SCard>
  )
}

/* ---------------- Herinneringen in je agenda (alleen web) ---------------- */

/** Uitleg, de gele statusbox als het bestand verouderd is (of "nog geen agendabestand"), de downloadknop en "Hoe werkt dit?". */
function CalendarCard() {
  const db = AppStore.db
  const [, bump] = useState(0); const [how, setHow] = useState(false)
  const n = Calendar.reminders(db).length
  const last = lastCalendar()
  const changed = last != null && last.fp !== Calendar.fingerprint(db)
  const when = last ? new Date(last.at).toLocaleString(db.lang, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : ''
  return (
    <SCard title={webText('cal_title')} text={tr('cal_intro2')} testId="agenda" small>
      {n === 0 ? <p class="scard-text">{webText('cal_none')}</p>
        : last == null ? <p class="scard-text" data-testid="agenda-geen">{tr('cal_no_file')}</p>
        : changed && (
          <div class="status-amber" role="status" data-testid="agenda-gewijzigd">
            <b>{tr('cal_outdated_title')}</b>{tr('cal_outdated', when, n)}
          </div>
        )}
      <Btn text={tr('cal_remake')} primary enabled={n > 0} testId="agenda-maken" class="full" onClick={() => { void saveCalendar().then(() => bump(x => x + 1)) }} />
      <div class="howto">
        <button type="button" aria-expanded={how} data-testid="agenda-uitleg" onClick={() => setHow(!how)}>
          {tr('cal_how_title')}<SvgPaths paths={CHEVRON_DOWN} size={18} style={{ transform: how ? 'rotate(180deg)' : undefined, transition: 'transform 160ms' }} />
        </button>
        {how && <p class="scard-text" style={{ margin: '2px 0 0' }}>{tr('cal_how_short')}</p>}
      </div>
    </SCard>
  )
}

/** 19 dec (wens van Techpainter): afspraken uit je agenda (.ics) importeren, opnieuw importeren of verwijderen; alleen lezen, alleen in deze browser. */
function AgendaImportCard() {
  const db = AppStore.db; const saved = AgendaStore.get()
  const file = useRef<HTMLInputElement>(null)
  const pick = () => file.current?.click()
  const chosen = (f: File | undefined) => {
    if (!f) return
    void f.text().then(text => {
      const n = AgendaStore.importText(text, today())
      void Ui.toast(n > 0 ? tr('agenda_imported_0', String(n)) : n === 0 ? tr('agenda_nothing') : tr('agenda_too_big'))
    })
  }
  const when = saved ? new Date(saved.at).toLocaleString(db.lang, { day: 'numeric', month: 'long' }) : ''
  return (
    <SCard title={tr('agenda_title')} text={tr('agenda_intro')} testId="agenda-import" small>
      {saved != null && <p class="scard-text" data-testid="agenda-stand">{tr('agenda_status_0_1', String(saved.events.length), when)}</p>}
      <input ref={file} type="file" accept=".ics,text/calendar" style={{ display: 'none' }} data-testid="agenda-bestand"
        onChange={e => { const el = e.currentTarget as HTMLInputElement; chosen(el.files?.[0]); el.value = '' }} />
      <div class="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <Btn text={tr(saved == null ? 'agenda_import' : 'agenda_import_again')} primary testId="agenda-importeren" onClick={pick} style={{ flex: '1 1 auto' }} />
        {saved != null && <Btn text={tr('agenda_remove')} testId="agenda-verwijderen" onClick={() => {
          const old = AgendaStore.clear()
          void Ui.toast(tr('agenda_removed'), tr('undo')).then(undo => { if (undo && old) AgendaStore.restore(old) })
        }} />}
      </div>
      <p class="scard-text" style={{ marginTop: 10, marginBottom: 0 }}>{tr('agenda_note')}</p>
    </SCard>
  )
}

/** Geluid bij doorstrepen (briefing 8: onder Dag) met een testknop. */
/** 22 dec (ontwerp van Techpainter, gelijk aan Android): voorkeuren voor meldingen: Pauze (alleen als die aan staat), Geluid bij afstrepen en een vlak Geluid proberen. */
function NotifPrefsCard() {
  const db = AppStore.db; const s = db.settings
  return (
    <section class="scard" data-testid="meldingen-voorkeuren">
      <h3 class="scard-title">{tr('notif_prefs')}</h3>
      {s.paused && <>
        <SwitchLine title={tr('pause')} desc={tr('a_moment_of_rest_no_notifications')} checked={s.paused} onChange={on => {
          Planner.setPaused(db, AppStore.rt, on, Date.now()); Ui.commit()
          Ui.fb = on ? tr('pause_is_on') : tr('reminders_follow_your_plan_again')
        }} />
        <div class="srule" />
      </>}
      <SwitchLine title={tr('sound_when_ticking_off')} desc={tr('a_short_soft_strike_through_sound')} checked={s.sound} onChange={on => { s.sound = on; Ui.commit() }} />
      <div class="spanel" data-testid="geluid-proberen">
        <div class="spanel-head"><SvgPaths paths={ICON_SPEAKER} size={18} color="var(--muted)" stroke={1.8} /><span>{tr('sound_preview')}</span></div>
        <div class="row" style={{ alignItems: 'center', gap: 10, marginTop: 6 }}>
          <p class="scard-text grow" style={{ margin: 0 }}>{tr('sound_preview_desc')}</p>
          <Btn text={tr('test_sound')} testId="test-geluid" enabled={s.sound && !s.paused} onClick={() => Feedback.pencil(true)} />
        </div>
      </div>
    </section>
  )
}
const ICON_SPEAKER = ['M4 9.5h3l4-3.5v12l-4-3.5H4z', 'M14.5 9.5a3.5 3.5 0 0 1 0 5', 'M17 7a7 7 0 0 1 0 10']



/**
 * Exporteren (downloaden, of delen als de browser dat kan) en importeren (bestand kiezen; Android- en webexports).
 * 5.8: standaard met wachtwoord (export-flow.tsx), datum van de laatste export, en de vaste tekst over back-ups.
 */
function DataCard() {
  const db = AppStore.db; const last = db.settings.lastExport
  const when = last > 0 ? new Date(last).toLocaleDateString(db.lang, { day: 'numeric', month: 'long', year: 'numeric' }) : null
  return (
    <SCard title={tr('export_import')} text={tr('includes_habits_categories_people_daily_rhythms')}>
      <div class="flow">
        <Btn text={tr('export')} testId="exporteren" onClick={() => startExport('download')} />
        <Btn text={tr('import')} testId="importeren" onClick={() => startImport('full')} />
        <Btn text={webText('share')} testId="delen" onClick={() => startExport('share')} />
      </div>
      <p class="scard-text" data-testid="laatste-export" style={{ margin: '10px 0 0' }}>{when != null ? tr('last_export_0', when) : tr('last_export_never')}</p>
      <p class="scard-text" style={{ margin: '6px 0 0' }}>{tr('web_data_note')}</p>
      <p class="scard-text" data-testid="export-fotos" style={{ margin: '6px 0 0' }}>{tr('export_photos_note')}</p>
    </SCard>
  )
}

/* ---------------- 7b: Personen delen (briefing 9: dezelfde export- en importflow als Gegevensbeheer) ---------------- */

function PersonsCard() {
  const db = AppStore.db; const c = ownCounts(db)
  const [file, setFile] = useState<PersonsFile | null>(null)
  const exportNow = () => startExport('download', 'persons')
  const importNow = () => startImport('persons', setFile)
  return (
    <SCard title={tr('persons_title')} text={tr('persons_share_intro')} testId="personen-delen">
      <p class="scard-text" style={{ color: 'var(--ink)', fontWeight: 600 }} data-testid="personen-telling">{trn('own_persons_n', c.persons) + ' · ' + trn('n_habits', c.habits)}</p>
      <Btn text={tr('persons_export')} primary enabled={c.persons > 0} testId="personen-exporteren" class="full" onClick={exportNow} />
      {c.persons === 0 && <p class="scard-text" style={{ margin: '6px 0 0' }}>{tr('persons_none')}</p>}
      <Btn text={tr('persons_import')} testId="personen-importeren" class="full" style={{ marginTop: 8 }} onClick={importNow} />
      {file && <PersonsImportSheet file={file} onClose={() => setFile(null)} />}
    </SCard>
  )
}

/** Overzicht vooraf (Nieuw en Overgeslagen); er verandert niets vóór "Importeer {n}". */
function PersonsImportSheet({ file, onClose }: { file: PersonsFile; onClose: () => void }) {
  const plan = planImport(AppStore.db, file); const n = plan.fresh.length + plan.loose.length, m = plan.skipped.length
  const go = () => {
    if (n === 0) return
    const added = applyImport(AppStore.dbRaw, file); onClose()
    if (added > 0) Ui.commit()
    Ui.fb = trn('persons_added_n', added)
  }
  const list = (label: string, names: string[], testId: string) => names.length > 0 && (
    <div class="imp-list" data-testid={testId}><div>{label}</div><ul>{names.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
  )
  return (
    <BottomSheet onClose={onClose} label={tr('persons_import')} testId="personen-import">
      <h2 class="sheet-title">{tr('persons_import')}</h2>
      <p class="sheet-sub" data-testid="personen-import-overzicht">{tr('persons_summary', trn('persons_new_n', plan.fresh.length), trn('persons_skipped_n', m)) + (plan.loose.length > 0 ? ' · ' + trn('n_habits', plan.loose.length) : '')}</p>
      {list(tr('persons_new_label'), plan.fresh.map(p => p.name), 'personen-nieuw')}
      {list(tr('persons_skipped_label'), plan.skipped.map(p => p.name), 'personen-overgeslagen')}
      {list(tr('persons_loose_label'), plan.loose.map(h => h.name), 'personen-losse-habits')}
      {n === 0 && <p class="sheet-sub" data-testid="personen-niets">{tr('persons_nothing_new')}</p>}
      <div class="sheet-row2">
        <button type="button" class="btn" onClick={onClose}>{tr('cancel_short')}</button>
        <button type="button" class="btn primary" disabled={n === 0} data-testid="personen-importeer" onClick={go}>{tr('persons_import_n', n)}</button>
      </div>
    </BottomSheet>
  )
}

/* ---------------- 7.1: Standaardinhoud, Opruimen, Opnieuw beginnen ---------------- */

function DefaultContentCard() {
  const [ask, setAsk] = useState(false)
  return (
    <SCard title={tr('default_content')} text={tr('restore_intro')} testId="standaardinhoud">
      <Btn text={tr('restore_default_content')} testId="herstel-knop" class="full" onClick={() => setAsk(true)} />
      {ask && (
        <BottomSheet onClose={() => setAsk(false)} label={tr('restore_default_content_2')} testId="herstel-vraag">
          <h2 class="sheet-title">{tr('restore_default_content_2')}</h2>
          <p class="sheet-sub" style={{ whiteSpace: 'pre-line' }}>{tr('the_original_people_in_inspiration_and')}</p>
          <div class="sheet-row2">
            <button type="button" class="btn" onClick={() => setAsk(false)}>{tr('cancel_short')}</button>
            <button type="button" class="btn primary" data-testid="herstel-ja" onClick={() => {
              AppStore.dbRaw.restoreDefaults(); clearBgChoice(); clearBgHidden(); Ui.commit(); setAsk(false); Ui.fb = tr('default_content_restored_your_own_content')
            }}>{tr('restore')}</button>
          </div>
        </BottomSheet>
      )}
    </SCard>
  )
}

/** "oudste van maart" (met jaartal als het niet dit jaar is), met de maandnamen uit de vertalingen. */
function oldestLabel(date: string, now: string): string {
  const m = parseInt(date.slice(5, 7), 10); const y = date.slice(0, 4)
  return tr('oldest_from_0', tr('month_name_' + m) + (y !== now.slice(0, 4) ? ' ' + y : ''))
}

function CleanupCard() {
  const db = AppStore.db; const t = today()
  const [kind, setKind] = useState<CleanKind | null>(null)
  const rows: [CleanKind, string, string][] = [['checks', 'habits_done', 'records_n'], ['tasks', 'finished_todos', 'items_n']]
  return (
    <SCard title={tr('cleanup_title')} text={tr('cleanup_intro')} testId="opruimen">
      {rows.map(([k, title, unit]) => {
        const st = cleanStats(db, k, t)
        return (
          <div key={k} class="clean-row" data-testid={'opruimen-rij-' + k}>
            <div class="grow" style={{ minWidth: 0 }}>
              <div>{tr(title)}</div>
              <div>{st.total === 0 ? trn(unit, 0) : trn(unit, st.total) + ' · ' + oldestLabel(st.oldest!, t)}</div>
            </div>
            <Btn text={st.total === 0 ? tr('cleanup_nothing') : tr('cleanup_button')} enabled={st.total > 0} testId={'opruimen-' + k} onClick={() => setKind(k)} />
          </div>
        )
      })}
      {kind && <CleanupSheet kind={kind} onClose={() => setKind(null)} />}
    </SCard>
  )
}

/** Opruimvenster: drie keuzes als radiogroep met aantallen, live waarschuwing, Annuleer en "Verwijder N" (rood). */
function CleanupSheet({ kind, onClose }: { kind: CleanKind; onClose: () => void }) {
  const t = today(); const st = cleanStats(AppStore.db, kind, t)
  const [choice, setChoice] = useState<CleanChoice>(DEFAULT_CHOICE)
  const n = st.counts[choice]
  const labels: Record<CleanChoice, string> = { d30: tr('older_than_30'), d90: tr('older_than_90'), all: tr('cleanup_all') }
  const title = tr(kind === 'checks' ? 'cleanup_checks_title' : 'cleanup_tasks_title')
  const go = () => {
    if (n === 0) return
    const done = runCleanup(AppStore.dbRaw, kind, choice, t); onClose(); Ui.commit()
    Ui.fb = done > 0 ? tr('cleared_0', done) : tr('nothing_to_clear')
  }
  const pick = (i: number) => setChoice(CLEAN_CHOICES[(i + CLEAN_CHOICES.length) % CLEAN_CHOICES.length])
  return (
    <BottomSheet onClose={onClose} label={title} testId="opruimen-vraag">
      <h2 class="sheet-title">{title}</h2>
      <p class="sheet-sub">{tr(kind === 'checks' ? 'cleanup_checks_text' : 'cleanup_tasks_text')}</p>
      <div role="radiogroup" aria-label={title} style={{ marginBottom: 6 }}
        onKeyDown={e => {
          const i = CLEAN_CHOICES.indexOf(choice)
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); pick(i + 1) }
          if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); pick(i - 1) }
        }}>
        {CLEAN_CHOICES.map(c => (
          <button key={c} type="button" role="radio" aria-checked={c === choice} tabIndex={c === choice ? 0 : -1} class="sheet-radio" data-testid={'opruimen-' + c}
            onClick={() => setChoice(c)}>
            <span class="dot" aria-hidden="true" /><span>{labels[c]}</span><span class="n">{st.counts[c]}</span>
          </button>
        ))}
      </div>
      <p class="sheet-warn" role="status" aria-live="polite" data-testid="opruimen-waarschuwing">
        {n === 0 ? tr('cleanup_nothing') : trn(kind === 'checks' ? 'cleanup_warn_records' : 'cleanup_warn_items', n)}
      </p>
      <div class="sheet-row2">
        <button type="button" class="btn" onClick={onClose}>{tr('cancel_short')}</button>
        <button type="button" class="btn danger-fill" disabled={n === 0} data-testid="opruimen-ja" onClick={go}>{tr('delete_n', n)}</button>
      </div>
    </BottomSheet>
  )
}

function StartOverCard() {
  const [ask, setAsk] = useState(false)
  return (
    <SCard title={tr('start_over')} text={tr('reset_explain')} testId="opnieuw-beginnen">
      <Btn text={tr('reset_to_default')} testId="reset-knop" class="full danger-fill" onClick={() => setAsk(true)} />
      {ask && <ResetSheet onClose={() => setAsk(false)} />}
    </SCard>
  )
}

/** Alles wissen: pas na exact "RESET" (hoofdlettergevoelig). "Eerst exporteren" staat boven de knoppen. */
function ResetSheet({ onClose }: { onClose: () => void }) {
  const [typed, setTyped] = useState('')
  const ok = typed === 'RESET'
  const go = () => {
    if (!ok) return
    onClose()
    AppStore.resetAll(); Ui.resetState(); Ui.commit(); void Photos.clear(); clearBgHidden()      // H: ook alle eigen achtergrondfoto's (31 dec: en de weggehaalde meegeleverde)
    Ui.fb = tr('reset_done')            // na de reset: in de (nieuwe) taal van het toestel
  }
  return (
    <BottomSheet onClose={onClose} label={tr('reset_title')} testId="reset-vraag">
      {/* 13 dec (9): compacter; de titel staat bovenaan en het invoerveld met "Reset app" onderaan, ook als het toetsenbord open is */}
      <h2 class="sheet-title compact">{tr('reset_title')}</h2>
      <div class="sheet-scroll">
        <p class="sheet-sub compact">{tr('reset_intro')}</p>
        <ul class="sheet-list compact">
          <li>{tr('reset_list_1')}</li><li>{tr('reset_list_2')}</li><li>{tr('reset_list_3')}</li><li>{tr('reset_list_4')}</li>
        </ul>
        <p class="sheet-warn" style={{ minHeight: 0, margin: '0 0 8px' }}>{tr('reset_warn')}</p>
        <button type="button" class="btn" data-testid="reset-exporteren" onClick={() => { onClose(); startExport('download') }}>{tr('export_first')}</button>
      </div>
      <div class="sheet-foot">
        <label class="sheet-label" for="reset-in">{tr('reset_type_label')}</label>
        <div class="sheet-field" data-testid="reset-invoer" style={{ height: 48, marginBottom: 8 }}>
          <input id="reset-in" value={typed} placeholder="RESET" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck={false} enterkeyhint="done"
            ref={el => { if (el && !el.dataset.f) { el.dataset.f = '1'; setTimeout(() => el.focus({ preventScroll: true }), 30) } }}
            onInput={e => setTyped((e.currentTarget as HTMLInputElement).value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); go() } }} />
        </div>
        <div class="sheet-row2">
          <button type="button" class="btn" onClick={onClose}>{tr('cancel_short')}</button>
          <button type="button" class="btn danger-fill" disabled={!ok} data-testid="reset-ja" onClick={go}>{tr('reset_button')}</button>
        </div>
      </div>
    </BottomSheet>
  )
}

/** De naam van een taal in die taal zelf ("Nederlands", "English"). */
function langName(lang: string): string {
  try { const n = new Intl.DisplayNames([lang], { type: 'language' }).of(lang) ?? lang; return n.charAt(0).toLocaleUpperCase(lang) + n.slice(1) } catch { return lang }
}

/** 21 dec (versie 27, Techpainter): wat er nieuw is, per datum, in de taal van de app. */
function ChangelogSheet({ onClose }: { onClose: () => void }) {
  const lang = AppStore.db.lang
  const fmt = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString(I18n.locale(lang), { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <BottomSheet onClose={onClose} label={tr('changelog_title')} testId="wat-is-nieuw">
      <div class="sheet-scroll changelog">
        <h2 class="sheet-title">{tr('changelog_title')}</h2>
        {CHANGELOG.map(e => (
          <section key={e.date}>
            <h3>{fmt(e.date)}</h3>
            <ul>{changeItems(e, lang).map(t => <li key={t}>{t}</li>)}</ul>
          </section>
        ))}
      </div>
    </BottomSheet>
  )
}
