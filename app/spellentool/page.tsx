import Link from 'next/link';
import { SPELLEN } from '../spellen';

// Overzicht van alle spellen. Dit is de pagina die in de Kennis Shop wordt ge-embed
// (iframe naar /spellentool). Een klik opent het spel binnen dezelfde iframe.

export const metadata = { title: 'Spellen' };

export default function Overzicht() {
  return (
    <main style={s.pagina}>
      <div style={s.kaart}>
        <p style={s.label}>Spellen</p>
        <h1 style={s.titel}>Kies een spel</h1>
        <p style={s.zacht}>Quizzen, puzzels en gespreksspellen om samen te spelen.</p>
        <div style={s.raster}>
          {SPELLEN.map((spel, i) => (
            <Link key={spel.slug} href={`/spel/${spel.slug}`} style={s.tegel}>
              <span style={s.nummer}>{i + 1}</span>
              <span>
                <span style={s.tegelLabel}>{spel.label}</span>
                <strong style={s.tegelTitel}>{spel.titel}</strong>
                <span style={s.tegelIntro}>{spel.intro}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

const s: Record<string, React.CSSProperties> = {
  pagina: {
    minHeight: '100vh', display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
    padding: 'clamp(1rem, 6vh, 4rem) 1rem 1rem', background: 'var(--color-achtergrond)',
  },
  kaart: {
    width: '100%', maxWidth: 820, background: 'var(--color-wit)', borderRadius: 20,
    padding: 'clamp(1.25rem, 4vw, 2.5rem)', boxShadow: '0 10px 30px rgba(42, 58, 60, 0.08)',
  },
  label: {
    fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
    color: 'var(--color-accent-2)', margin: 0,
  },
  titel: { color: 'var(--color-primair)', fontSize: 'clamp(1.75rem, 5vw, 2.5rem)', lineHeight: 1.2, margin: '0.25rem 0 0.75rem' },
  zacht: { opacity: 0.7, margin: 0 },
  raster: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.75rem', marginTop: '1.75rem' },
  tegel: {
    display: 'flex', gap: '0.9rem', alignItems: 'flex-start', padding: '1rem', borderRadius: 14,
    borderWidth: 2, borderStyle: 'solid', borderColor: 'var(--color-achtergrond)',
    color: 'var(--color-tekst)', textDecoration: 'none', lineHeight: 1.4,
  },
  nummer: {
    flexShrink: 0, width: 32, height: 32, borderRadius: 8, display: 'grid', placeItems: 'center',
    background: 'var(--color-achtergrond)', fontWeight: 700, color: 'var(--color-primair)',
  },
  tegelLabel: { display: 'block', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-accent-2)' },
  tegelTitel: { display: 'block', color: 'var(--color-primair)', fontSize: '1.1rem', margin: '0.15rem 0 0.3rem' },
  tegelIntro: { display: 'block', fontSize: '0.9rem', opacity: 0.75 },
};
