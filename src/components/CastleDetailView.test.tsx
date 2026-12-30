import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CastleDetailView } from './CastleDetailView';
import type { Castle } from '../store/types';
import { ConservationState, HistoricalPeriod, Region } from '../store/types';
import { calculateXp } from '../utils/xp';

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

const render = (castle: Castle) =>
  renderToStaticMarkup(
    <CastleDetailView
      castle={castle}
      visitState="nao-visitado"
      now={now}
      isPhone={false}
      onClose={() => undefined}
    />
  );

describe('CastleDetailView close control', () => {
  it('renders a 44px close button with an accessible name', () => {
    const html = render(guimaraes);

    expect(html).toContain('aria-label="Close castle details"');
    expect(html).toContain('type="button"');
    expect(html).toContain('width:44px;height:44px');
  });
});

describe('CastleDetailView content', () => {
  it('shows the name, district, period, conservation and description', () => {
    const html = render(guimaraes);

    expect(html).toContain('Castelo de Guimarães');
    expect(html).toContain('Braga');
    expect(html).toContain('Medieval - Reconquista');
    expect(html).toContain('Conservado');
    expect(html).toContain('Considered the cradle of Portugal.');
  });

  it('shows each curiosity as a list item with the scroll icon', () => {
    const html = render(guimaraes);

    expect(html).toContain('<li');
    expect(html).toContain('A legend says D. Afonso Henriques was born here.');
    expect(html).toContain('lucide-scroll-text');
  });

  it('shows the difficulty in English and the visit time in minutes', () => {
    const html = render(guimaraes);

    expect(html).toContain('Moderate');
    expect(html).toContain('About 60 min');
  });

  it('shows the XP from calculateXp', () => {
    expect(calculateXp(guimaraes)).toBe(150);
    expect(render(guimaraes)).toContain('150 XP');
  });

  it('shows a disabled check-in placeholder', () => {
    const html = render(guimaraes);

    expect(html).toContain('Check in');
    expect(html).toContain('Coming soon');
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>[^<]*Check in/);
  });

  it('links to the official website in a new tab when one exists', () => {
    const html = render(guimaraes);

    expect(html).toContain('href="https://castelodeguimaraes.pt"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('shows no website link when the castle has none', () => {
    const html = render({ ...guimaraes, website: undefined });
    expect(html).not.toContain('href=');
  });
});

describe('CastleDetailView opening status', () => {
  it('shows the open status and closing time at a time inside the hours', () => {
    const everyDay = { open: '10:00', close: '18:00' };
    const castle: Castle = {
      ...guimaraes,
      openingHours: {
        monday: everyDay,
        tuesday: everyDay,
        wednesday: everyDay,
        thursday: everyDay,
        friday: everyDay,
        saturday: everyDay,
        sunday: everyDay,
      },
    };
    expect(render(castle)).toContain('Open · closes at 18:00');
  });
});
