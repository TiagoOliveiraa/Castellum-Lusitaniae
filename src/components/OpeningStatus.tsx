import { STATUS_COLOUR } from '../utils/castleDetailPalette';
import { WEEKDAY_NAMES, type OpeningStatus as OpeningStatusValue } from '../utils/openingHours';

type OpeningStatusProps = {
  status: OpeningStatusValue;
  now: Date;
  todayHours: string | null;
};

const weekdayAfter = (now: Date, dayOffset: number) =>
  WEEKDAY_NAMES[(now.getDay() + dayOffset) % 7];

const describeStatus = (status: OpeningStatusValue, now: Date) => {
  if (status.kind === 'open') {
    return { text: `Open · closes at ${status.closesAt}`, colour: STATUS_COLOUR.open };
  }
  if (status.kind === 'closed') {
    const { dayOffset, time } = status.opens;
    const when =
      dayOffset === 0
        ? 'today'
        : dayOffset === 1
          ? 'tomorrow'
          : `on ${weekdayAfter(now, dayOffset)}`;
    return { text: `Closed · opens ${when} at ${time}`, colour: STATUS_COLOUR.closed };
  }
  return { text: 'Hours not available', colour: STATUS_COLOUR.unknown };
};

export const OpeningStatus = ({ status, now, todayHours }: OpeningStatusProps) => {
  const { text, colour } = describeStatus(status, now);
  return (
    <div>
      <p style={{ margin: 0, fontWeight: 700, color: colour }}>{text}</p>
      {todayHours && <p style={{ margin: '4px 0 0', fontSize: 13 }}>{`Today: ${todayHours}`}</p>}
    </div>
  );
};
