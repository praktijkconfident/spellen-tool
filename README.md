# Tool Starter

Starter template voor de workshop **Bouw jouw eigen Interactieve Kennis Tool** van [Energieke Lieke](https://energiekelieke.nl).

## Aan de slag

Volg het interactieve stappenplan in jouw Kennis Shop leeromgeving.

## Structuur

```
app/
  spellen.ts              ← lijst van de 10 spellen: titel, uitleg en geheim adres
  vragen.ts               ← leest een vragen-CSV in
  components/Spel.tsx     ← het spel zelf (meerkeuze en gesprekskaarten)
  spel/[slug]/page.tsx    ← één losse pagina per spel
vragen/                   ← de CSV's met vragen (niet los te downloaden)
```

Elk spel staat op een eigen adres: https://spellen-tool.vercel.app/spel/<slug>, met de slug uit app/spellen.ts.
Er zijn geen links tussen de spellen, zodat elk spel apart verkocht kan worden.

## Vragen bijwerken

Vervang het bestand in vragen/ door een nieuwe versie met dezelfde naam en dezelfde kolommen
(nummer;categorie;type;vraag;A;B;C;D;juist;antwoord;toelichting, opgeslagen als CSV UTF-8).

## Lokaal draaien

```bash
npm install
npm run dev
```

Open daarna een spel, bijvoorbeeld localhost:3000/spel/<slug>.
