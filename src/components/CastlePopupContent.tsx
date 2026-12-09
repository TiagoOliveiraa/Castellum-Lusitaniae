import type { VisitState } from '../utils/markers';
import { getVisitStateLabel } from '../utils/markers';
import { POPUP_PALETTE } from '../utils/mapPalette';

type CastlePopupContentProps = {
  name: string;
  visitState: VisitState;
};

export const CastlePopupContent = ({ name, visitState }: CastlePopupContentProps) => {
  return (
    <div style={{ fontFamily: 'Georgia, serif' }}>
      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: POPUP_PALETTE.title }}>
        {name}
      </h3>
      <p style={{ margin: '4px 0 0', fontSize: 13, color: POPUP_PALETTE.label }}>
        {getVisitStateLabel(visitState)}
      </p>
    </div>
  );
};
