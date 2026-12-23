import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CastleDetailPanelView } from './CastleDetailPanel';
import { useCastleStore } from '../store/useCastleStore';

const guimaraes = useCastleStore.getState().castles.find((castle) => castle.id === '1');
if (!guimaraes) throw new Error('dataset has no castle 1');

const now = new Date(2026, 11, 14, 12, 0);

const render = (overrides: { castle: typeof guimaraes | null; isOpen: boolean }) =>
  renderToStaticMarkup(
    <CastleDetailPanelView
      castle={overrides.castle}
      visitState="nao-visitado"
      isOpen={overrides.isOpen}
      isPhone={false}
      now={now}
      onClose={() => undefined}
    />
  );

describe('CastleDetailPanelView', () => {
  it('shows no castle when none is selected', () => {
    expect(render({ castle: null, isOpen: false })).not.toContain('Castelo de Guimarães');
  });

  it('shows the selected castle and is not inert while open', () => {
    const html = render({ castle: guimaraes, isOpen: true });

    expect(html).toContain('Castelo de Guimarães');
    expect(html).not.toContain('inert');
  });

  it('is inert while closed so keyboard focus cannot reach it', () => {
    expect(render({ castle: guimaraes, isOpen: false })).toContain('inert');
  });
});
