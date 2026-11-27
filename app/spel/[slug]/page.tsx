import { notFound } from 'next/navigation';
import Spel from '../../components/Spel';
import { SPELLEN, vindSpel } from '../../spellen';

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
  return <Spel spel={spel} />;
}
