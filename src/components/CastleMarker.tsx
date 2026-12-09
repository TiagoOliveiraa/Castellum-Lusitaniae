import L from 'leaflet';
import { Marker, Popup } from 'react-leaflet';
import defaultMarkerUrl from 'leaflet/dist/images/marker-icon.png';
import type { Castle } from '../store/types';
import { getMarkerSpec, type MarkerSpec, type VisitState } from '../utils/markers';
import { CastlePopupContent } from './CastlePopupContent';

type CastleMarkerProps = {
  castle: Castle;
  visitState: VisitState;
};

// Icons embed the castle's name in their alt text, so they are cached per castle and state.
const iconCache = new Map<string, L.DivIcon>();

const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const buildIcon = (spec: MarkerSpec): L.DivIcon => {
  const [width, height] = spec.size;
  const html =
    `<img src="${escapeAttribute(spec.iconUrl)}" alt="${escapeAttribute(spec.label)}" ` +
    `style="width:100%;height:100%;display:block" ` +
    `onerror="this.onerror=null;this.src='${escapeAttribute(defaultMarkerUrl)}'">`;

  return L.divIcon({
    className: spec.iconKey,
    html,
    iconSize: [width, height],
    iconAnchor: spec.iconAnchor,
    popupAnchor: spec.popupAnchor,
  });
};

const getIcon = (castle: Castle, spec: MarkerSpec): L.DivIcon => {
  const cacheKey = `${castle.id}:${spec.iconKey}`;
  const cached = iconCache.get(cacheKey);
  if (cached) return cached;

  const icon = buildIcon(spec);
  iconCache.set(cacheKey, icon);
  return icon;
};

export const CastleMarker = ({ castle, visitState }: CastleMarkerProps) => {
  const spec = getMarkerSpec(castle, visitState);
  const icon = getIcon(castle, spec);

  return (
    <Marker
      position={[castle.coordinates.lat, castle.coordinates.lng]}
      icon={icon}
      title={spec.label}
    >
      <Popup className="castellum-popup">
        <CastlePopupContent name={castle.name} visitState={visitState} />
      </Popup>
    </Marker>
  );
};
