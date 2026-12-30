import type { Castle } from '../store/types';

export type OpeningHours = Castle['openingHours'];

export type OpeningStatus =
  | { kind: 'unknown' }
  | { kind: 'open'; closesAt: string }
  | { kind: 'closed'; opens: { dayOffset: number; time: string } };

const DAY_KEYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

type Range = { open: string; close: string };

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const rangeOnDay = (hours: OpeningHours, dayOffset: number, now: Date): Range | null => {
  const entry = hours[DAY_KEYS[(now.getDay() + dayOffset) % 7]];
  return entry && entry !== 'closed' ? entry : null;
};

export const getTodayHours = (hours: OpeningHours, now: Date): string | null => {
  const today = rangeOnDay(hours, 0, now);
  return today ? `${today.open}–${today.close}` : null;
};

export const getOpeningStatus = (hours: OpeningHours, now: Date): OpeningStatus => {
  const minute = now.getHours() * 60 + now.getMinutes();
  const today = rangeOnDay(hours, 0, now);

  if (today && toMinutes(today.open) <= minute && minute < toMinutes(today.close)) {
    return { kind: 'open', closesAt: today.close };
  }

  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const range = rangeOnDay(hours, dayOffset, now);
    const stillAhead = dayOffset > 0 || (range !== null && toMinutes(range.open) > minute);
    if (range && stillAhead) {
      return { kind: 'closed', opens: { dayOffset, time: range.open } };
    }
  }

  return { kind: 'unknown' };
};
