import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import styled from 'styled-components';
import { CastleMarkers } from '../components/CastleMarkers';
import { MapPanSync } from '../components/MapPanSync';
import { CastleDetailPanel } from '../components/CastleDetailPanel';
import { ParchmentPortugal } from '../components/ParchmentPortugal';
import { PARCHMENT_PALETTE } from '../utils/mapPalette';
import { PORTUGAL_BOUNDS } from '../utils/portugal';

const TILE_URL = 'https://tiles.stadiamaps.com/tiles/stamen_toner_lite/{z}/{x}/{y}{r}.png';

const Attribution = styled.div`
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  font-size: 10px;
  color: ${PARCHMENT_PALETTE.ink};
  pointer-events: none;
  width: max-content;
  max-width: calc(100% - 16px);
  text-align: center;

  a {
    color: inherit;
    text-decoration: none;
  }
`;

const ZoomWrapper = styled.div`
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ZoomButton = styled.button`
  width: 36px;
  height: 36px;
  background: #1a1209;
  border: 1px solid #c9a84c66;
  color: #c9a84c;
  font-size: 18px;
  font-weight: 700;
  font-family: serif;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    inset 0 0 6px #0006,
    0 2px 6px #0008;
  transition:
    background 0.15s,
    border-color 0.15s;

  &:first-child {
    border-radius: 4px 4px 0 0;
    border-bottom: none;
  }

  &:last-child {
    border-radius: 0 0 4px 4px;
  }

  &:hover {
    background: #2a1e0a;
    border-color: #c9a84c;
  }

  &:active {
    background: #c9a84c22;
  }
`;

const MedievalZoomControl = () => {
  const map = useMap();
  return (
    <ZoomWrapper>
      <ZoomButton onClick={() => map.zoomIn()} title="Zoom in">
        +
      </ZoomButton>
      <ZoomButton onClick={() => map.zoomOut()} title="Zoom out">
        −
      </ZoomButton>
    </ZoomWrapper>
  );
};

const PORTUGAL_CENTER: [number, number] = [39.5, -8.0];
const PORTUGAL_ZOOM = 7;

const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.02 .03' numOctaves='5' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .42 0 0 0 0 .26 0 0 0 0 .1 .45 0 0 0 -.13'/%3E%3C/filter%3E%3Crect width='600' height='600' filter='url(%23g)'/%3E%3C/svg%3E\")";

const FullMap = styled(MapContainer)`
  width: 100%;
  height: 100vh;
  background: ${PARCHMENT_PALETTE.paper};

  .leaflet-tile-pane {
    filter: brightness(0.7) contrast(2.5) sepia(0.75);
    mix-blend-mode: multiply;
    opacity: 0.85;
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 500;
    pointer-events: none;
    mix-blend-mode: multiply;
    background: radial-gradient(ellipse at center, transparent 55%, #7a4d1f66 100%), ${PAPER_GRAIN};
  }
`;

export const Map = () => (
  <>
    <FullMap
      center={PORTUGAL_CENTER}
      zoom={PORTUGAL_ZOOM}
      minZoom={6}
      maxBounds={PORTUGAL_BOUNDS}
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer url={TILE_URL} />
      <ParchmentPortugal />
      <CastleMarkers />
      <MapPanSync />
      <MedievalZoomControl />
      <Attribution>
        &copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy;{' '}
        <a href="https://stamen.com">Stamen Design</a> &copy;{' '}
        <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy;{' '}
        <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>
      </Attribution>
    </FullMap>
    <CastleDetailPanel />
  </>
);
