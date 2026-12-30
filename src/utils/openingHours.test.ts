import { describe, expect, it } from 'vitest';
import { getOpeningStatus, getTodayHours } from './openingHours';
import type { Castle } from '../store/types';

type Hours = Castle['openingHours'];

const everyDay = (open: string, close: string): Hours => ({
  monday: { open, close },
  tuesday: { open, close },
  wednesday: { open, close },
  thursday: { open, close },
  friday: { open, close },
  saturday: { open, close },
  sunday: { open, close },
});

const at = (hour: number, minute = 0) => new Date(2026, 11, 14, hour, minute);

describe('getOpeningStatus', () => {
  it('is open at 12:00 for 10:00–18:00 and reports the closing time', () => {
    expect(getOpeningStatus(everyDay('10:00', '18:00'), at(12))).toEqual({
      kind: 'open',
      closesAt: '18:00',
    });
  });

  it('is closed before opening and reports today’s opening time', () => {
    expect(getOpeningStatus(everyDay('10:00', '18:00'), at(9, 59))).toEqual({
      kind: 'closed',
      opens: { dayOffset: 0, time: '10:00' },
    });
  });

  it('is closed at exactly the closing minute', () => {
    expect(getOpeningStatus(everyDay('10:00', '18:00'), at(18)).kind).toBe('closed');
  });

  it('is closed after closing and opens tomorrow', () => {
    expect(getOpeningStatus(everyDay('10:00', '18:00'), at(19))).toEqual({
      kind: 'closed',
      opens: { dayOffset: 1, time: '10:00' },
    });
  });

  it('looks ahead to a day with hours three days later', () => {
    const hours: Hours = { thursday: { open: '09:00', close: '17:00' } };
    expect(getOpeningStatus(hours, at(12))).toEqual({
      kind: 'closed',
      opens: { dayOffset: 3, time: '09:00' },
    });
  });

  it('is unknown when no day in the next seven has hours', () => {
    expect(getOpeningStatus({}, at(12))).toEqual({ kind: 'unknown' });
  });

  it('treats 00:00–23:59 as open all day with closing time 23:59', () => {
    expect(getOpeningStatus(everyDay('00:00', '23:59'), at(23, 58))).toEqual({
      kind: 'open',
      closesAt: '23:59',
    });
  });

  it('is not unknown when today has no entry but hours exist later in the week', () => {
    const hours: Hours = { wednesday: { open: '10:00', close: '18:00' } };
    expect(getOpeningStatus(hours, at(12)).kind).not.toBe('unknown');
  });

  it('treats an explicit closed day as no hours and looks ahead', () => {
    const hours: Hours = {
      monday: 'closed',
      tuesday: { open: '10:00', close: '18:00' },
    };
    expect(getOpeningStatus(hours, at(12))).toEqual({
      kind: 'closed',
      opens: { dayOffset: 1, time: '10:00' },
    });
  });
});

describe('getTodayHours', () => {
  it('formats today’s hours as a range', () => {
    expect(getTodayHours(everyDay('10:00', '18:00'), at(12))).toBe('10:00–18:00');
  });

  it('returns null when today has no entry or is a closed day', () => {
    expect(getTodayHours({}, at(12))).toBeNull();
    expect(getTodayHours({ monday: 'closed' }, at(12))).toBeNull();
  });
});
