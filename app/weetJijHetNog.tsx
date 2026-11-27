import fs from 'node:fs';
import path from 'node:path';
import Spel from './components/Spel';
import { vindSpel } from './spellen';
import { naarVragen, parseCsv } from './vragen';

// "Weet jij het nog?" op de oude adressen (/, /tool en /spellentool),
// zodat embeds die al online staan blijven werken. Alleen dit ene spel.
export default function WeetJijHetNog() {
  const spel = vindSpel('weet-jij-het-nog-c1eu9k41')!;
  const tekst = fs.readFileSync(path.join(process.cwd(), 'vragen', spel.bestand), 'utf8');
  return <Spel spel={spel} vragen={naarVragen(parseCsv(tekst))} />;
}
