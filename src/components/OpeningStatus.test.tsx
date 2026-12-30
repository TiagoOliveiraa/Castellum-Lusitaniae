import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { OpeningStatus } from './OpeningStatus';
import { STATUS_COLOUR } from '../utils/castleDetailPalette';

const monday = new Date(2026, 11, 14, 12, 0);

describe('OpeningStatus', () => {
  it('shows the closing time and the open colour when open', () => {
    const html = renderToStaticMarkup(
      <OpeningStatus status={{ kind: 'open', closesAt: '18:00' }} now={monday} todayHours={null} />
    );
    expect(html).toContain('Open · closes at 18:00');
    expect(html).toContain(STATUS_COLOUR.open);
  });

  it('shows the next opening today when closed earlier the same day', () => {
    const html = renderToStaticMarkup(
      <OpeningStatus
        status={{ kind: 'closed', opens: { dayOffset: 0, time: '09:00' } }}
        now={monday}
        todayHours={null}
      />
    );
    expect(html).toContain('Closed · opens today at 09:00');
    expect(html).toContain(STATUS_COLOUR.closed);
  });

  it('shows tomorrow when the next opening is the next day', () => {
    const html = renderToStaticMarkup(
      <OpeningStatus
        status={{ kind: 'closed', opens: { dayOffset: 1, time: '09:00' } }}
        now={monday}
        todayHours={null}
      />
    );
    expect(html).toContain('Closed · opens tomorrow at 09:00');
  });

  it('shows the weekday when the next opening is later than tomorrow', () => {
    const html = renderToStaticMarkup(
      <OpeningStatus
        status={{ kind: 'closed', opens: { dayOffset: 3, time: '09:00' } }}
        now={monday}
        todayHours={null}
      />
    );
    expect(html).toContain('Closed · opens on Thursday at 09:00');
  });

  it('shows hours not available with no open or closed colour', () => {
    const html = renderToStaticMarkup(
      <OpeningStatus status={{ kind: 'unknown' }} now={monday} todayHours={null} />
    );
    expect(html).toContain('Hours not available');
    expect(html).not.toContain(STATUS_COLOUR.open);
    expect(html).not.toContain(STATUS_COLOUR.closed);
  });

  it('highlights today’s hours when they exist', () => {
    const html = renderToStaticMarkup(
      <OpeningStatus status={{ kind: 'unknown' }} now={monday} todayHours="10:00–18:00" />
    );
    expect(html).toContain('Today: 10:00–18:00');
  });

  it('shows no today’s-hours line when there are none', () => {
    const html = renderToStaticMarkup(
      <OpeningStatus status={{ kind: 'unknown' }} now={monday} todayHours={null} />
    );
    expect(html).not.toContain('Today:');
  });
});
