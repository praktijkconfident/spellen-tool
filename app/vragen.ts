// ════════════════════════════════════════════════════════════
//  Zet de regels uit een vragen-CSV om naar vragen voor het spel.
//  Kolommen: nummer;categorie;type;vraag;A;B;C;D;juist;antwoord;toelichting
// ════════════════════════════════════════════════════════════

export const LETTERS = ['A', 'B', 'C', 'D'] as const;
export type Letter = (typeof LETTERS)[number];

export type Vraag = {
  nummer: number;
  categorie: string;
  open: boolean;
  vraag: string;
  opties: Partial<Record<Letter, string>>;
  juist: Letter | null;
  antwoord: string;
  toelichting: string;
};

// Eenvoudige CSV-parser: puntkomma als scheidingsteken, ondersteunt "aanhalingstekens".
export function parseCsv(tekst: string): string[][] {
  const rijen: string[][] = [];
  let rij: string[] = [];
  let veld = '';
  let inQuotes = false;
  tekst = tekst.replace(/^﻿/, '');

  for (let i = 0; i < tekst.length; i++) {
    const c = tekst[i];
    if (inQuotes) {
      if (c === '"' && tekst[i + 1] === '"') { veld += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else veld += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ';') { rij.push(veld); veld = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && tekst[i + 1] === '\n') i++;
      rij.push(veld); veld = '';
      if (rij.some((v) => v.trim() !== '')) rijen.push(rij);
      rij = [];
    } else veld += c;
  }
  rij.push(veld);
  if (rij.some((v) => v.trim() !== '')) rijen.push(rij);
  return rijen;
}

export function naarVragen(rijen: string[][]): Vraag[] {
  const [kop, ...data] = rijen;
  const idx = (naam: string) => kop.findIndex((k) => k.trim().toLowerCase() === naam);
  const kol = {
    nummer: idx('nummer'), categorie: idx('categorie'), type: idx('type'), vraag: idx('vraag'),
    A: idx('a'), B: idx('b'), C: idx('c'), D: idx('d'),
    juist: idx('juist'), antwoord: idx('antwoord'), toelichting: idx('toelichting'),
  };
  const get = (r: string[], i: number) => (i >= 0 ? (r[i] ?? '').trim() : '');

  return data
    .map((r): Vraag => {
      const opties: Partial<Record<Letter, string>> = {};
      for (const l of LETTERS) {
        const tekst = get(r, kol[l]);
        if (tekst) opties[l] = tekst;
      }
      const juist = get(r, kol.juist).toUpperCase() as Letter;
      const heeftJuist = LETTERS.includes(juist) && !!opties[juist];
      return {
        nummer: Number(get(r, kol.nummer)),
        categorie: get(r, kol.categorie),
        open: get(r, kol.type).toLowerCase() === 'open' || !heeftJuist,
        vraag: get(r, kol.vraag),
        opties,
        juist: heeftJuist ? juist : null,
        antwoord: get(r, kol.antwoord),
        toelichting: get(r, kol.toelichting),
      };
    })
    .filter((v) => v.vraag);
}
