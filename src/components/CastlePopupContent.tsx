import type { VisitState } from '../utils/markers';
import { getVisitStateLabel } from '../utils/markers';
import { PANEL_SERIF } from '../utils/castleDetailPalette';
import { POPUP_PALETTE } from '../utils/mapPalette';

type CastlePopupContentProps = {
  name: string;
  visitState: VisitState;
};

export const CastlePopupContent = ({ name, visitState }: CastlePopupContentProps) => {
  return (
    <div>
      <h2
        style={{
          margin: 0,
          fontFamily: PANEL_SERIF,
          fontSize: 24,
          lineHeight: 1.25,
          fontWeight: 700,
          textWrap: 'balance',
          color: POPUP_PALETTE.title,
        }}
      >
        {name}
      </h2>
      <p style={{ margin: '6px 0 0', fontSize: 14, color: POPUP_PALETTE.label }}>
        {getVisitStateLabel(visitState)}
      </p>
    </div>
  );
};
