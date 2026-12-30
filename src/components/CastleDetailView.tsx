import { ScrollText, X } from 'lucide-react';
import type { Castle } from '../store/types';
import type { VisitState } from '../utils/markers';
import { CONSERVATION_COLOUR, PANEL_PALETTE } from '../utils/castleDetailPalette';
import { calculateXp } from '../utils/xp';
import { CastleBadge } from './CastleBadge';
import { CastleImage } from './CastleImage';
import { OpeningStatus } from './OpeningStatus';
import { getOpeningStatus, getTodayHours } from '../utils/openingHours';
import { CastlePopupContent } from './CastlePopupContent';

type CastleDetailViewProps = {
  castle: Castle;
  visitState: VisitState;
  now: Date;
  isPhone: boolean;
  onClose: () => void;
};

const DIFFICULTY_LABEL: Record<Castle['difficulty'], string> = {
  fácil: 'Easy',
  moderado: 'Moderate',
  difícil: 'Hard',
};

const closeButtonStyle = {
  position: 'absolute' as const,
  top: 8,
  right: 8,
  width: 44,
  height: 44,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'transparent',
  border: `1px solid ${PANEL_PALETTE.title}66`,
  color: PANEL_PALETTE.title,
  cursor: 'pointer',
};

const sectionStyle = { marginTop: 16 };

export const CastleDetailView = ({ castle, visitState, now, onClose }: CastleDetailViewProps) => (
  <div style={{ padding: 16, position: 'relative' }}>
    <button
      type="button"
      aria-label="Close castle details"
      onClick={onClose}
      style={closeButtonStyle}
    >
      <X size={20} />
    </button>
    <CastleImage src={castle.images[0]} alt={castle.name} />
    <CastlePopupContent name={castle.name} visitState={visitState} />
    <div style={sectionStyle}>
      <OpeningStatus
        status={getOpeningStatus(castle.openingHours, now)}
        now={now}
        todayHours={getTodayHours(castle.openingHours, now)}
      />
    </div>
    <p style={sectionStyle}>{castle.district}</p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
      <CastleBadge label={castle.period} colour={PANEL_PALETTE.title} />
      <CastleBadge
        label={castle.conservationState}
        colour={CONSERVATION_COLOUR[castle.conservationState]}
      />
    </div>
    <p style={sectionStyle}>{castle.description}</p>
    <ul style={{ ...sectionStyle, listStyle: 'none', padding: 0 }}>
      {castle.curiosities.map((item) => (
        <li key={item} style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <ScrollText size={16} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
    <p style={sectionStyle}>
      {`${DIFFICULTY_LABEL[castle.difficulty]} · About ${castle.visitDuration} min`}
    </p>
    <p style={{ marginTop: 8 }}>{`${calculateXp(castle)} XP`}</p>
    <div style={sectionStyle}>
      <button type="button" disabled>
        Check in
      </button>
      <p style={{ margin: '4px 0 0', fontSize: 12 }}>Coming soon</p>
    </div>
    {castle.website && (
      <p style={sectionStyle}>
        <a href={castle.website} target="_blank" rel="noopener noreferrer">
          Official website
        </a>
      </p>
    )}
  </div>
);
