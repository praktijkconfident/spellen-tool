import Spel from '../components/Spel';
import { vindSpel } from '../spellen';

// /tool blijft het spel "Weet jij het nog?" tonen, zodat bestaande embeds blijven werken.
export default function Tool() {
  return <Spel spel={vindSpel('weet-jij-het-nog')!} terugLink={false} />;
}
