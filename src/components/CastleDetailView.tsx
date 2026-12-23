import { X } from 'lucide-react';
import type { Castle } from '../store/types';
import type { VisitState } from '../utils/markers';
import { CastlePopupContent } from './CastlePopupContent';

type CastleDetailViewProps = {
  castle: Castle;
  visitState: VisitState;
  now: Date;
  isPhone: boolean;
  onClose: () => void;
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
  border: '1px solid #c9a84c66',
  color: '#c9a84c',
  cursor: 'pointer',
};

export const CastleDetailView = ({ castle, visitState, onClose }: CastleDetailViewProps) => (
  <div style={{ padding: 16, position: 'relative' }}>
    <button
      type="button"
      aria-label="Close castle details"
      onClick={onClose}
      style={closeButtonStyle}
    >
      <X size={20} />
    </button>
    <CastlePopupContent name={castle.name} visitState={visitState} />
  </div>
);
