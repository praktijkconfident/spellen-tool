'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { SpelInfo } from '../spellen';

// ════════════════════════════════════════════════════════════
//  Eén spelonderdeel voor alle spellen.
//  - type "meerkeuze": antwoordknoppen, goed/fout en een score
//  - type "open":      gesprekskaart zonder goed antwoord
// ════════════════════════════════════════════════════════════

const LETTERS = ['A', 'B', 'C', 'D'] as const;
// Korte pauze na een nieuwe vraag, zodat een dubbelklik niet meteen een antwoord kiest.
const KLIK_PAUZE_MS = 500;
type Letter = (typeof LETTERS)[number];

type Vraag = {
  nummer: number;
  categorie: string;
  open: boolean;
  vraag: string;
  opties: Partial<Record<Letter, string>>;
  juist: Letter | null;
  antwoord: string;
  toelichting: string;
};

type Fase = 'laden' | 'fout' | 'start' | 'spelen' | 'einde';

// Eenvoudige CSV-parser: puntkomma als scheidingsteken, ondersteunt "aanhalingstekens".
function parseCsv(tekst: string): string[][] {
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

function naarVragen(rijen: string[][]): Vraag[] {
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

function schud<T>(lijst: T[]): T[] {
  const a = [...lijst];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// "Wat kies je: X of Y?" → [X, Y], zodat een dilemma als twee keuzes getoond wordt.
function splitsDilemma(vraag: string): [string, string] | null {
  const m = vraag.match(/^[^:]+:\s*(.+?)\s+of\s+(.+?)\??$/i);
  return m ? [m[1], m[2]] : null;
}

export default function Spel({ spel, terugLink = true }: { spel: SpelInfo; terugLink?: boolean }) {
  const [fase, setFase] = useState<Fase>('laden');
  const [alleVragen, setAlleVragen] = useState<Vraag[]>([]);
  const [categorie, setCategorie] = useState('Alle');
  const [aantal, setAantal] = useState(spel.opVolgorde ? Number.MAX_SAFE_INTEGER : 10);
  const [ronde, setRonde] = useState<Vraag[]>([]);
  const [positie, setPositie] = useState(0);
  const [gekozen, setGekozen] = useState<Letter | null>(null);
  const [score, setScore] = useState(0);
  const klikbaarVanaf = useRef(0);

  useEffect(() => {
    fetch(encodeURI(spel.bestand))
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.text();
      })
      .then((tekst) => {
        const vragen = naarVragen(parseCsv(tekst));
        if (vragen.length === 0) throw new Error('geen vragen');
        setAlleVragen(vragen);
        setFase('start');
      })
      .catch(() => setFase('fout'));
  }, [spel.bestand]);

  const categorieen = useMemo(
    () => ['Alle', ...Array.from(new Set(alleVragen.map((v) => v.categorie)))],
    [alleVragen],
  );
  const beschikbaar = categorie === 'Alle' ? alleVragen : alleVragen.filter((v) => v.categorie === categorie);
  const aantalOpties = [5, 10, 20].filter((n) => n < beschikbaar.length).concat(beschikbaar.length);
  const alleenOpen = alleVragen.length > 0 && alleVragen.every((v) => v.open);
  const aantalMetScore = ronde.filter((v) => !v.open).length;

  function startRonde() {
    const lijst = spel.opVolgorde ? beschikbaar : schud(beschikbaar);
    setRonde(lijst.slice(0, Math.min(aantal, beschikbaar.length)));
    setPositie(0);
    setGekozen(null);
    setScore(0);
    setFase('spelen');
    klikbaarVanaf.current = Date.now() + KLIK_PAUZE_MS;
  }

  function kies(letter: Letter) {
    if (gekozen || Date.now() < klikbaarVanaf.current) return;
    setGekozen(letter);
    if (letter === ronde[positie].juist) setScore((s) => s + 1);
  }

  function volgende() {
    if (Date.now() < klikbaarVanaf.current) return;
    if (positie + 1 >= ronde.length) setFase('einde');
    else {
      setPositie((p) => p + 1);
      setGekozen(null);
      klikbaarVanaf.current = Date.now() + KLIK_PAUZE_MS;
    }
  }

  const laatste = positie + 1 >= ronde.length;
  const volgendeTekst = laatste ? (aantalMetScore > 0 ? 'Bekijk resultaat' : 'Afronden') : alleenOpen ? 'Volgende kaart' : 'Volgende vraag';

  return (
    <main style={s.pagina}>
      <div style={s.kaart}>
        {terugLink && fase !== 'spelen' && (
          <Link href="/spellentool" style={s.terug}>← Alle spellen</Link>
        )}

        {fase === 'laden' && <p style={s.zacht}>Vragen laden…</p>}

        {fase === 'fout' && (
          <>
            <h1 style={s.titel}>Oeps</h1>
            <p>De vragen konden niet worden geladen. Controleer of het bestand <em>{spel.bestand.slice(1)}</em> in de map <em>public</em> staat.</p>
          </>
        )}

        {fase === 'start' && (
          <>
            <p style={s.label}>{spel.label}</p>
            <h1 style={s.titel}>{spel.titel}</h1>
            <p style={s.zacht}>{spel.intro}</p>

            {categorieen.length > 2 && (
              <>
                <h2 style={s.kopje}>{spel.opVolgorde ? 'Kies een ronde' : 'Kies een onderwerp'}</h2>
                <div style={s.keuzes}>
                  {categorieen.map((c) => (
                    <button key={c} onClick={() => setCategorie(c)} style={c === categorie ? s.chipActief : s.chip}>
                      {c === 'Alle' ? (spel.opVolgorde ? 'Alle rondes' : 'Alles door elkaar') : c}
                    </button>
                  ))}
                </div>
              </>
            )}

            {aantalOpties.length > 1 && (
              <>
                <h2 style={s.kopje}>{alleenOpen ? 'Aantal kaarten' : 'Aantal vragen'}</h2>
                <div style={s.keuzes}>
                  {aantalOpties.map((n) => (
                    <button
                      key={n}
                      onClick={() => setAantal(n)}
                      style={n === Math.min(aantal, beschikbaar.length) ? s.chipActief : s.chip}
                    >
                      {n === beschikbaar.length ? `Alle ${n}` : n}
                    </button>
                  ))}
                </div>
              </>
            )}

            <button onClick={startRonde} style={{ ...s.knop, marginTop: '2rem' }}>
              {alleenOpen ? 'Start het spel' : 'Start de quiz'}
            </button>
          </>
        )}

        {fase === 'spelen' && ronde[positie] && (() => {
          const v = ronde[positie];
          const goed = gekozen === v.juist;
          const voortgang = v.open ? positie + 1 : positie + (gekozen ? 1 : 0);
          return (
            <>
              <div style={s.voortgangRij}>
                <span style={s.label}>{v.categorie}</span>
                <span style={s.zacht}>
                  {alleenOpen ? 'Kaart' : 'Vraag'} {positie + 1} van {ronde.length}
                  {aantalMetScore > 0 && ` · Score ${score}`}
                </span>
              </div>
              <div style={s.balk}>
                <div style={{ ...s.balkVulling, width: `${(voortgang / ronde.length) * 100}%` }} />
              </div>

              {v.open ? (
                <OpenKaart vraag={v.vraag} uitleg={spel.uitleg} />
              ) : (
                <>
                  <h1 style={s.vraag}>{v.vraag}</h1>
                  <div style={s.opties}>
                    {LETTERS.filter((l) => v.opties[l]).map((l) => {
                      let stijl = s.optie;
                      if (gekozen) {
                        if (l === v.juist) stijl = { ...s.optie, ...s.optieGoed };
                        else if (l === gekozen) stijl = { ...s.optie, ...s.optieFout };
                        else stijl = { ...s.optie, opacity: 0.5 };
                      }
                      return (
                        <button key={l} onClick={() => kies(l)} disabled={!!gekozen} style={stijl}>
                          <span style={s.letter}>{l}</span>
                          <span>{v.opties[l]}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {v.open && (
                <button onClick={volgende} style={{ ...s.knop, marginTop: '1.5rem' }}>{volgendeTekst}</button>
              )}

              {!v.open && gekozen && (
                <div style={{ ...s.feedback, borderLeftColor: goed ? 'var(--color-accent-3)' : 'var(--color-accent-1)' }}>
                  <strong style={{ color: goed ? 'var(--color-primair)' : 'var(--color-tekst)' }}>
                    {goed ? 'Goed zo!' : `Helaas, het juiste antwoord is: ${v.antwoord || (v.juist && v.opties[v.juist])}`}
                  </strong>
                  {v.toelichting && <p style={{ margin: '0.5rem 0 0' }}>{v.toelichting}</p>}
                  <button onClick={volgende} style={{ ...s.knop, marginTop: '1rem' }}>{volgendeTekst}</button>
                </div>
              )}
            </>
          );
        })()}

        {fase === 'einde' && (
          <>
            {aantalMetScore > 0 ? (
              <>
                <p style={s.label}>Resultaat</p>
                <h1 style={s.titel}>{score} van de {aantalMetScore} goed</h1>
                <p style={s.zacht}>{eindTekst(score / aantalMetScore)}</p>
              </>
            ) : (
              <>
                <p style={s.label}>Klaar</p>
                <h1 style={s.titel}>Alle kaarten gespeeld</h1>
                <p style={s.zacht}>Wat was het mooiste verhaal van deze ronde? Speel nog een ronde voor nieuwe gesprekken.</p>
              </>
            )}
            <div style={{ ...s.keuzes, marginTop: '2rem' }}>
              <button onClick={startRonde} style={s.knop}>Nog een ronde</button>
              <button onClick={() => setFase('start')} style={s.knopLicht}>Andere instellingen</button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function OpenKaart({ vraag, uitleg }: { vraag: string; uitleg?: string }) {
  const dilemma = splitsDilemma(vraag);
  return (
    <>
      {dilemma ? (
        <>
          <h1 style={s.vraag}>Wat kies jij?</h1>
          <div style={s.dilemma}>
            <div style={s.dilemmaKeuze}>{hoofdletter(dilemma[0])}</div>
            <span style={s.of}>of</span>
            <div style={s.dilemmaKeuze}>{hoofdletter(dilemma[1])}</div>
          </div>
        </>
      ) : (
        <h1 style={{ ...s.vraag, fontSize: 'clamp(1.4rem, 4vw, 1.9rem)' }}>{vraag}</h1>
      )}
      {uitleg && <p style={s.uitleg}>{uitleg}</p>}
    </>
  );
}

function hoofdletter(t: string) {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function eindTekst(ratio: number) {
  if (ratio === 1) return 'Alles goed! Knap gedaan.';
  if (ratio >= 0.7) return 'Knap gedaan, je bent prima in vorm.';
  if (ratio >= 0.4) return 'Mooi resultaat, er zat veel goeds tussen.';
  return 'Leuk geprobeerd! Speel nog een ronde en kijk hoe het nu gaat.';
}

const s: Record<string, React.CSSProperties> = {
  pagina: {
    // Bovenaan uitlijnen (niet verticaal centreren), zodat de antwoorden niet verschuiven
    // onder de muis wanneer het feedbackblok verdwijnt.
    minHeight: '100vh', display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
    padding: 'clamp(1rem, 6vh, 4rem) 1rem 1rem', background: 'var(--color-achtergrond)',
  },
  kaart: {
    width: '100%', maxWidth: 680, background: 'var(--color-wit)', borderRadius: 20,
    padding: 'clamp(1.25rem, 4vw, 2.5rem)', boxShadow: '0 10px 30px rgba(42, 58, 60, 0.08)',
  },
  terug: {
    display: 'inline-block', marginBottom: '1rem', fontSize: '0.9rem',
    color: 'var(--color-primair)', textDecoration: 'none', fontWeight: 600,
  },
  label: {
    fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
    color: 'var(--color-accent-2)', margin: 0,
  },
  titel: { color: 'var(--color-primair)', fontSize: 'clamp(1.75rem, 5vw, 2.5rem)', lineHeight: 1.2, margin: '0.25rem 0 0.75rem' },
  kopje: { fontSize: '1rem', margin: '1.75rem 0 0.75rem' },
  zacht: { opacity: 0.7, margin: 0 },
  keuzes: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem' },
  chip: {
    padding: '0.5rem 1rem', borderRadius: 999, border: '2px solid var(--color-accent-3)',
    background: 'transparent', color: 'var(--color-tekst)', font: 'inherit', cursor: 'pointer',
  },
  chipActief: {
    padding: '0.5rem 1rem', borderRadius: 999, border: '2px solid var(--color-primair)',
    background: 'var(--color-primair)', color: 'var(--color-wit)', font: 'inherit', cursor: 'pointer',
  },
  knop: {
    padding: '0.8rem 1.6rem', borderRadius: 12, border: 'none', background: 'var(--color-accent-2)',
    color: 'var(--color-wit)', font: 'inherit', fontWeight: 700, cursor: 'pointer',
  },
  knopLicht: {
    padding: '0.8rem 1.6rem', borderRadius: 12, border: '2px solid var(--color-accent-2)', background: 'transparent',
    color: 'var(--color-primair)', font: 'inherit', fontWeight: 700, cursor: 'pointer',
  },
  voortgangRij: { display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.9rem' },
  balk: { height: 8, borderRadius: 999, background: 'var(--color-achtergrond)', margin: '0.75rem 0 1.5rem', overflow: 'hidden' },
  balkVulling: { height: '100%', background: 'var(--color-accent-3)', transition: 'width 0.3s ease' },
  vraag: { fontSize: 'clamp(1.25rem, 3.5vw, 1.6rem)', lineHeight: 1.35, margin: '0 0 1.25rem' },
  opties: { display: 'grid', gap: '0.75rem' },
  optie: {
    display: 'flex', alignItems: 'center', gap: '0.9rem', width: '100%', textAlign: 'left',
    padding: '0.85rem 1rem', borderRadius: 12,
    borderWidth: 2, borderStyle: 'solid', borderColor: 'var(--color-achtergrond)',
    background: 'var(--color-wit)', color: 'var(--color-tekst)', font: 'inherit', fontSize: '1.05rem',
    cursor: 'pointer', transition: 'opacity 0.2s',
  },
  optieGoed: { borderColor: 'var(--color-accent-3)', background: 'var(--color-achtergrond)', opacity: 1 },
  optieFout: { borderColor: 'var(--color-accent-1)', background: '#f6eed8', opacity: 1 },
  letter: {
    flexShrink: 0, width: 32, height: 32, borderRadius: 8, display: 'grid', placeItems: 'center',
    background: 'var(--color-achtergrond)', fontWeight: 700, color: 'var(--color-primair)',
  },
  feedback: { marginTop: '1.25rem', padding: '1rem 1.25rem', borderRadius: 12, borderLeftWidth: 5, borderLeftStyle: 'solid', background: '#f5f9f6' },
  dilemma: { display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '0.75rem' },
  dilemmaKeuze: {
    padding: '1.5rem 1rem', borderRadius: 16, background: 'var(--color-achtergrond)', textAlign: 'center',
    fontWeight: 700, fontSize: 'clamp(1.05rem, 3vw, 1.3rem)', color: 'var(--color-primair)', lineHeight: 1.3,
  },
  of: { fontStyle: 'italic', opacity: 0.6 },
  uitleg: { marginTop: '1.25rem', marginBottom: 0, padding: '0.85rem 1rem', borderRadius: 12, background: '#f6eed8', fontSize: '0.95rem' },
};
