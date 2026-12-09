import type { VisitState } from '../utils/markers';
import { getVisitStateLabel } from '../utils/markers';

type CastlePopupContentProps = {
  name: string;
  visitState: VisitState;
};

export const CastlePopupContent = ({ name, visitState }: CastlePopupContentProps) => {
  return (
    <div>
      <h3 style={{ margin: 0, fontSize: 14 }}>{name}</h3>
      <p style={{ margin: '4px 0 0', fontSize: 12 }}>{getVisitStateLabel(visitState)}</p>
    </div>
  );
};
