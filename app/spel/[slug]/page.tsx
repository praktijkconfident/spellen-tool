import fs from 'node:fs';
import path from 'node:path';
import { notFound } from 'next/navigation';
import Spel from '../../components/Spel';
import { SPELLEN, vindSpel } from '../../spellen';
import { naarVragen, parseCsv } from '../../vragen';

// Elk spel heeft een eigen, moeilijk te raden adres (zie slug in app/spellen.ts).
// Er zijn geen links tussen de spellen: een klant ziet alleen het spel dat in
// de eigen Kennis Shop-les is ingesloten.

export const dynamicParams = false;

export function generateStaticParams() {
  return SPELLEN.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const spel = vindSpel((await params).slug);
  return { title: spel ? spel.titel : 'Spel niet gevonden' };
}

export default async function SpelPagina({ params }: { params: Promise<{ slug: string }> }) {
  const spel = vindSpel((await params).slug);
  if (!spel) notFound();
  const tekst = fs.readFileSync(path.join(process.cwd(), 'vragen', spel.bestand), 'utf8');
  return <Spel spel={spel} vragen={naarVragen(parseCsv(tekst))} />;
}
