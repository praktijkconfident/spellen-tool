// ════════════════════════════════════════════════════════════
//  Overzicht van alle spellen.
//  Elk spel leest zijn vragen uit een CSV-bestand in /vragen
//  (puntkomma-gescheiden, opgeslagen als CSV UTF-8).
//  Kolommen: nummer;categorie;type;vraag;A;B;C;D;juist;antwoord;toelichting
//  type = "meerkeuze" (met goed antwoord en score) of "open" (gesprekskaart).
// ════════════════════════════════════════════════════════════

export type SpelInfo = {
  slug: string;
  bestand: string;
  label: string;
  titel: string;
  intro: string;
  /** Uitleg die bij open vragen (gesprekskaarten) boven elke kaart staat. */
  uitleg?: string;
  /** Vragen in de volgorde van de CSV spelen in plaats van door elkaar. */
  opVolgorde?: boolean;
};

export const SPELLEN: SpelInfo[] = [
  {
    slug: 'weet-jij-het-nog-c1eu9k41',
    bestand: '01 Weet jij het nog.csv',
    label: 'Quiz',
    titel: 'Weet jij het nog?',
    intro: 'Test je geheugen met vragen over muziek, film, tv en nieuws uit vroeger tijden.',
  },
  {
    slug: 'wie-van-ons-rwux4bw4',
    bestand: '02 Wie van ons.csv',
    label: 'Samen spelen',
    titel: 'Wie van ons…?',
    intro: 'Lees de vraag voor, tel tot drie en wijs tegelijk naar degene die het best bij de vraag past.',
    uitleg: 'Tel tot drie en wijs tegelijk. Wie de meeste vingers krijgt, vertelt een verhaal.',
  },
  {
    slug: 'waar-of-verzonnen-eqbsygtq',
    bestand: '03 Waar of verzonnen.csv',
    label: 'Quiz',
    titel: 'Waar of verzonnen?',
    intro: 'Is het een echt weetje of is het verzonnen? Kies en ontdek het antwoord.',
  },
  {
    slug: 'wat-zou-jij-kiezen-5g7djorf',
    bestand: '04 Wat zou jij kiezen.csv',
    label: 'Samen spelen',
    titel: 'Wat zou jij kiezen?',
    intro: 'Twee keuzes, één antwoord. Kies, en vertel elkaar waarom.',
    uitleg: 'Iedereen kiest tegelijk. Vertel daarna om de beurt waarom.',
  },
  {
    slug: 'de-ontbrekende-schakel-eioazz6k',
    bestand: '05 De ontbrekende schakel.csv',
    label: 'Puzzel',
    titel: 'De ontbrekende schakel',
    intro: 'Zoek het verband, vind wat niet past of maak de reeks af.',
  },
  {
    slug: 'wie-spreekt-de-waarheid-jlnab1zc',
    bestand: '06 Wie spreekt de waarheid.csv',
    label: 'Puzzel',
    titel: 'Wie spreekt de waarheid?',
    intro: 'Lees de uitspraken goed. Slechts één ervan is waar. Wie is de dader?',
  },
  {
    slug: 'hoeveel-denk-jij-vzxcvrpv',
    bestand: '07 Hoeveel denk jij.csv',
    label: 'Quiz',
    titel: 'Hoeveel denk jij?',
    intro: 'Schatten en rekenen: welk getal klopt?',
  },
  {
    slug: 'zet-het-op-een-rijtje-h0510kbq',
    bestand: '08 Zet het op een rijtje.csv',
    label: 'Quiz',
    titel: 'Zet het op een rijtje',
    intro: 'Welke volgorde is de juiste, van oud naar nieuw?',
  },
  {
    slug: 'op-dezelfde-golflengte-oqmfksp7',
    bestand: '09 Op dezelfde golflengte.csv',
    label: 'Samen spelen',
    titel: 'Op dezelfde golflengte',
    intro: 'Denk je hetzelfde als de anderen? Roep tegelijk je antwoord en kijk wie op één lijn zit.',
    uitleg: 'Tel tot drie en roep tegelijk je antwoord. Zeggen twee mensen hetzelfde? Dan krijgen ze allebei een punt.',
  },
  {
    slug: 'de-avond-van-de-vijf-rondes-6eorilrq',
    bestand: '10 De avond van de vijf rondes.csv',
    label: 'Spelavond',
    titel: 'De avond van de vijf rondes',
    intro: 'Een complete spelavond: vijf rondes uit verschillende spellen, achter elkaar. Elke avond andere vragen.',
    opVolgorde: true,
  },
];

export function vindSpel(slug: string) {
  return SPELLEN.find((s) => s.slug === slug);
}
