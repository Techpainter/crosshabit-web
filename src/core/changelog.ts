/*
 * 21 dec (versie 27, Techpainter): wat er nieuw is in de webversie, te zien met een tik op "CrossHabit Web" onderaan Instellingen.
 * Per datum een paar korte regels, in de vijf talen van de app. Nieuwste bovenaan.
 */
export type ChangeLang = 'nl' | 'en' | 'de' | 'fr' | 'es'
export interface ChangeEntry { date: string; items: Record<ChangeLang, readonly string[]> }

export const CHANGELOG: readonly ChangeEntry[] = [
  { date: '2026-12-31', items: {
    nl: ['Dertien bekende vrouwen met elk acht habits; bekende personen staan op achternaam.', 'Theatermaskers bovenin wisselen tussen jezelf en de persoon; Leef als staat in een matglazen pil.', 'Het glas achter de tabs is alleen wazig en stopt net onder de tabs; teksten op een foto worden wit of donker.', 'Voortgang toont alleen habits die je ooit afvinkte; de rest zie je met Tonen.', 'Nieuwe instelling: Tabs en bovenkant vastzetten.', 'Een to-do met een tijd veeg je om te bewerken of te verwijderen.'],
    en: ['Thirteen famous women with eight habits each; famous people are sorted by surname.', 'Theatre masks at the top switch between yourself and the person; Live as sits in a frosted pill.', 'The glass behind the tabs is only blurred and stops just below the tabs; text on a photo turns white or dark.', 'Progress only shows habits you have ever ticked off; see the rest with Show.', 'New setting: pin tabs and top.', 'Swipe a to-do with a time to edit or delete it.'],
    de: ['Dreizehn bekannte Frauen mit je acht Habits; bekannte Personen stehen nach Nachnamen.', 'Theatermasken oben wechseln zwischen dir und der Person; Leben wie steht in einer Milchglas-Pille.', 'Das Glas hinter den Tabs ist nur verschwommen und endet knapp unter den Tabs; Text auf einem Foto wird weiß oder dunkel.', 'Fortschritt zeigt nur Habits, die du je abgehakt hast; den Rest siehst du mit Anzeigen.', 'Neue Einstellung: Tabs und oberen Bereich fixieren.', 'Wische ein To-do mit Uhrzeit, um es zu bearbeiten oder zu löschen.'],
    fr: ['Treize femmes célèbres avec huit habitudes chacune ; les personnes célèbres sont triées par nom.', 'Les masques de théâtre en haut passent de toi à la personne ; Vivre comme est dans une pilule givrée.', 'Le verre derrière les onglets est seulement flou et s’arrête juste sous les onglets ; le texte sur une photo devient blanc ou foncé.', 'Progression ne montre que les habitudes déjà cochées ; le reste avec Afficher.', 'Nouveau réglage : fixer les onglets et le haut.', 'Glisse une tâche avec une heure pour la modifier ou la supprimer.'],
    es: ['Trece mujeres famosas con ocho hábitos cada una; las personas famosas van por apellido.', 'Las máscaras de teatro arriba cambian entre tú y la persona; Vive como está en una píldora esmerilada.', 'El cristal detrás de las pestañas solo difumina y termina justo debajo de ellas; el texto sobre una foto se vuelve blanco u oscuro.', 'Progreso solo muestra hábitos que alguna vez marcaste; el resto con Mostrar.', 'Nuevo ajuste: fijar pestañas y parte superior.', 'Desliza una tarea con hora para editarla o borrarla.'],
  } },
  { date: '2026-12-21', items: {
    nl: ['Rustiger kleuren: salie voor tabbladen, schakelaars en de quote.', 'Je gegevens staan nu in IndexedDB, met een reservekopie.', 'Leef als een bekend persoon toont al zijn habits.', 'Ongesorteerd is te pauzeren.', 'Nieuwe achtergronden voor Dalí en Murakami.', 'Elke keer dat je de quote opent, zie je een nieuwe.'],
    en: ['Calmer colours: sage for tabs, switches and the quote.', 'Your data is now stored in IndexedDB, with a backup copy.', 'Living as a famous person shows all their habits.', 'Unsorted can be paused.', 'New backgrounds for Dalí and Murakami.', 'Every time you open the quote, you see a new one.'],
    de: ['Ruhigere Farben: Salbei für Tabs, Schalter und das Zitat.', 'Deine Daten liegen jetzt in IndexedDB, mit einer Sicherungskopie.', 'Leben wie eine bekannte Person zeigt alle ihre Habits.', 'Unsortiert lässt sich pausieren.', 'Neue Hintergründe für Dalí und Murakami.', 'Jedes Mal, wenn du das Zitat öffnest, siehst du ein neues.'],
    fr: ['Couleurs plus calmes : sauge pour les onglets, les interrupteurs et la citation.', 'Tes données sont maintenant dans IndexedDB, avec une copie de secours.', 'Vivre comme une personne célèbre affiche toutes ses habitudes.', 'Non classé peut être mis en pause.', 'Nouveaux fonds pour Dalí et Murakami.', 'Chaque fois que tu ouvres la citation, tu en vois une nouvelle.'],
    es: ['Colores más tranquilos: salvia para pestañas, interruptores y la cita.', 'Tus datos están ahora en IndexedDB, con una copia de seguridad.', 'Vivir como una persona famosa muestra todos sus hábitos.', 'Sin clasificar se puede pausar.', 'Nuevos fondos para Dalí y Murakami.', 'Cada vez que abres la cita, ves una nueva.'],
  } },
  { date: '2026-12-20', items: {
    nl: ['Kaarten met een zacht verloop en een licht randje bovenin.', 'Frissere mapkleuren.', 'Dagknoppen als één verzonken balk; Once zet een habit meteen in vandaag.', 'Het script is opgedeeld en afbeeldingen werken offline.', 'Onderaan Instellingen staat de datum van de versie.'],
    en: ['Cards with a soft gradient and a light top edge.', 'Fresher folder colours.', 'Day buttons as one inset bar; Once puts a habit in today right away.', 'The script is split up and images work offline.', 'The bottom of Settings shows the date of the version.'],
    de: ['Karten mit sanftem Verlauf und hellem Rand oben.', 'Frischere Ordnerfarben.', 'Tagesknöpfe als eine vertiefte Leiste; Einmalig setzt ein Habit sofort in heute.', 'Das Skript ist aufgeteilt und Bilder funktionieren offline.', 'Unten in den Einstellungen steht das Datum der Version.'],
    fr: ['Cartes avec un dégradé doux et un bord clair en haut.', 'Couleurs de dossiers plus fraîches.', 'Les boutons des jours forment une seule barre en creux ; Une fois met une habitude dans aujourd’hui tout de suite.', 'Le script est découpé et les images fonctionnent hors ligne.', 'Le bas des Réglages affiche la date de la version.'],
    es: ['Tarjetas con un degradado suave y un borde claro arriba.', 'Colores de carpeta más frescos.', 'Los botones de los días forman una sola barra hundida; Una vez pone un hábito en hoy enseguida.', 'El script está dividido y las imágenes funcionan sin conexión.', 'Abajo en Ajustes aparece la fecha de la versión.'],
  } },
  { date: '2026-12-19', items: {
    nl: ['Nieuwe habitkaart met doel, tijden en dagen; tijden per dag.', 'Mappen pauzeren; categorieën zijn weg.', 'Dag: nu-lijn, to-do\'s met tijd en deadline, vegen om een habit uit vandaag te halen.', 'Afspraken uit een agendabestand (.ics) in Dag.', 'Leef als: alleen de dag van de persoon, met een regel naar Mezelf.'],
    en: ['New habit card with goal, times and days; times per day.', 'Pause folders; categories are gone.', 'Day: now line, to-dos with time and deadline, swipe to remove a habit from today.', 'Appointments from a calendar file (.ics) in Day.', 'Live as: only the person\'s day, with a line to Myself.'],
    de: ['Neue Habit-Karte mit Ziel, Zeiten und Tagen; Zeiten pro Tag.', 'Ordner pausieren; Kategorien sind weg.', 'Tag: Jetzt-Linie, To-dos mit Zeit und Frist, wischen, um ein Habit aus heute zu nehmen.', 'Termine aus einer Kalenderdatei (.ics) im Tag.', 'Leben als: nur der Tag der Person, mit einer Zeile zu Ich.'],
    fr: ['Nouvelle carte d’habitude avec objectif, heures et jours ; heures par jour.', 'Mettre des dossiers en pause ; les catégories ont disparu.', 'Jour : ligne de l’heure, tâches avec heure et échéance, glisser pour retirer une habitude d’aujourd’hui.', 'Rendez-vous d’un fichier d’agenda (.ics) dans Jour.', 'Vivre comme : seulement la journée de la personne, avec une ligne vers Moi.'],
    es: ['Nueva tarjeta de hábito con objetivo, horas y días; horas por día.', 'Pausar carpetas; las categorías ya no están.', 'Día: línea de ahora, tareas con hora y plazo, desliza para quitar un hábito de hoy.', 'Citas de un archivo de calendario (.ics) en Día.', 'Vivir como: solo el día de la persona, con una línea hacia Yo.'],
  } },
  { date: '2026-12-18', items: {
    nl: ['Achtergronden van bekende personen wisselen elke 10 minuten; tik om er zelf een te kiezen, nog een tik zet hem vast.'],
    en: ['Backgrounds of famous people change every 10 minutes; tap to pick one yourself, tap again to pin it.'],
    de: ['Hintergründe bekannter Personen wechseln alle 10 Minuten; tippe, um selbst einen zu wählen, noch einmal, um ihn festzuhalten.'],
    fr: ['Les fonds des personnes célèbres changent toutes les 10 minutes ; touche pour en choisir un, touche encore pour l’épingler.'],
    es: ['Los fondos de personas famosas cambian cada 10 minutos; toca para elegir uno, toca otra vez para fijarlo.'],
  } },
]

export function changeItems(e: ChangeEntry, lang: string): readonly string[] {
  const k = (['nl', 'en', 'de', 'fr', 'es'] as const).find(x => lang.startsWith(x)) ?? 'en'
  return e.items[k]
}
