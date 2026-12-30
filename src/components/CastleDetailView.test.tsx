import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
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

const renderCss = (castle: Castle) => {
  const sheet = new ServerStyleSheet();
  try {
    renderToStaticMarkup(
      sheet.collectStyles(
        <CastleDetailView
          castle={castle}
          visitState="nao-visitado"
          now={now}
          isPhone={false}
          onClose={() => undefined}
        />
      )
    );
    return sheet.getStyleTags();
  } finally {
    sheet.seal();
  }
};

describe('CastleDetailView close control', () => {
  it('renders a close button with an accessible name', () => {
    const html = render(guimaraes);

    expect(html).toContain('aria-label="Close castle details"');
    expect(html).toContain('type="button"');
  });

  it('is a round 44px target with hover, press and keyboard focus states', () => {
    const css = renderCss(guimaraes);

    expect(css).toMatch(/width:\s*44px;\s*height:\s*44px/);
    expect(css).toMatch(/border-radius:\s*50%/);
    expect(css).toContain(':hover');
    expect(css).toContain(':active');
    expect(css).toContain(':focus-visible');
  });

  it('stays pinned while the panel scrolls', () => {
    expect(renderCss(guimaraes)).toMatch(/position:\s*sticky/);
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

  it('labels the difficulty, estimated visit time and XP reward', () => {
    const html = render(guimaraes);

    expect(html).toMatch(/Difficulty<\/dt><dd[^>]*>Moderate</);
    expect(html).toMatch(/Estimated visit<\/dt><dd[^>]*>60 min</);
    expect(html).toMatch(/Reward<\/dt><dd[^>]*>150 XP</);
  });

  it('introduces the curiosities with a heading', () => {
    expect(render(guimaraes)).toMatch(/<h3[^>]*>.*Curiosities<\/h3>/);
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

describe('CastleDetailView check-in position', () => {
  const renderLayout = (isPhone: boolean) =>
    renderToStaticMarkup(
      <CastleDetailView
        castle={guimaraes}
        visitState="nao-visitado"
        now={now}
        isPhone={isPhone}
        onClose={() => undefined}
      />
    );

  it('keeps the check-in in a footer outside the scrolling content on desktop', () => {
    const html = renderLayout(false);

    expect(html).toMatch(/<\/div><footer[^>]*>.*Check in.*<\/footer><\/div>$/);
    expect(html.indexOf('Official website')).toBeLessThan(html.indexOf('<footer'));
  });

  it('keeps the check-in inside the content on phones', () => {
    const html = renderLayout(true);

    expect(html).not.toContain('<footer');
    expect(html.match(/Check in/g)).toHaveLength(1);
    expect(html.indexOf('Check in')).toBeLessThan(html.indexOf('Official website'));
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
