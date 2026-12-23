import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CastleDetailView } from './CastleDetailView';
import type { Castle } from '../store/types';
import { ConservationState, HistoricalPeriod, Region } from '../store/types';

const guimaraes: Castle = {
  id: '1',
  name: 'Castelo de Guimarães',
  slug: 'castelo-de-guimaraes',
  coordinates: { lat: 41.4478, lng: -8.2902 },
  region: Region.Norte,
  district: 'Braga',
  period: HistoricalPeriod.MedievalRecrutas,
  description: 'Considered the cradle of Portugal.',
  curiosities: ['A legend says D. Afonso Henriques was born here.'],
  images: [],
  difficulty: 'moderado',
  visitDuration: 60,
  accessibility: false,
  website: 'https://castelodeguimaraes.pt',
  openingHours: {},
  conservationState: ConservationState.Conservado,
};

const now = new Date(2026, 11, 14, 12, 0);

describe('CastleDetailView close control', () => {
  it('renders a 44px close button with an accessible name', () => {
    const html = renderToStaticMarkup(
      <CastleDetailView
        castle={guimaraes}
        visitState="nao-visitado"
        now={now}
        isPhone={false}
        onClose={() => undefined}
      />
    );

    expect(html).toContain('aria-label="Close castle details"');
    expect(html).toContain('type="button"');
    expect(html).toContain('width:44px;height:44px');
  });
});
