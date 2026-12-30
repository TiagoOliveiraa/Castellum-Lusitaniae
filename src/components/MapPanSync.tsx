import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { useIsPhone } from '../hooks/useIsPhone';
import { useCastleSelectionStore } from '../store/useCastleSelectionStore';
import { useCastleStore } from '../store/useCastleStore';
import { getPanPadding } from '../utils/detailLayout';

export const MapPanSync = () => {
  const map = useMap();
  const castleId = useCastleSelectionStore((state) => state.castleId);
  const isOpen = useCastleSelectionStore((state) => state.isOpen);
  const castles = useCastleStore((state) => state.castles);
  const isPhone = useIsPhone();

  useEffect(() => {
    if (!isOpen) return;
    const castle = castles.find((item) => item.id === castleId);
    const padding = getPanPadding(isPhone);
    if (!castle || !padding) return;
    map.panInside([castle.coordinates.lat, castle.coordinates.lng], padding);
  }, [map, isOpen, castleId, castles, isPhone]);

  return null;
};
