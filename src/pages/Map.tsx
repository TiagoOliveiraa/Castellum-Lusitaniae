import { useState, useEffect, useLayoutEffect } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap, useMapEvents } from 'react-leaflet';
import type { GeoJsonObject } from 'geojson';
import type { LeafletMouseEvent } from 'leaflet';
import styled from 'styled-components';
import { isInPortugal, PORTUGAL_POLYGON } from '../utils/portugal';
import L from 'leaflet';

const TILE_URL = 'https://tiles.stadiamaps.com/tiles/stamen_watercolor/{z}/{x}/{y}.jpg';
const ATTRIBUTION =
  'Map tiles by <a href="https://stamen.com">Stamen Design</a>, ' +
  '<a href="https://creativecommons.org/licenses/by/3.0">CC BY 3.0</a> &mdash; ' +
  'Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const PORTUGAL_GEOJSON_URL =
  'https://raw.githubusercontent.com/johan/world.geo.json/master/countries/PRT.geo.json';

const Attribution = styled.div`
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  font-size: 9px;
  color: #00000066;
  pointer-events: none;
  white-space: nowrap;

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
  box-shadow: inset 0 0 6px #0006, 0 2px 6px #0008;
  transition: background 0.15s, border-color 0.15s;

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
      <ZoomButton onClick={() => map.zoomIn()} title="Zoom in">+</ZoomButton>
      <ZoomButton onClick={() => map.zoomOut()} title="Zoom out">−</ZoomButton>
    </ZoomWrapper>
  );
};

// Clips the labels tile layer to Portugal's shape
const PortugalLabelsLayer = () => {
  const map = useMap();

  useLayoutEffect(() => {
    if (!map.getPane('labelsPane')) {
      const pane = map.createPane('labelsPane');
      pane.style.zIndex = '450';
      pane.style.pointerEvents = 'none';
    }
  }, [map]);

  useEffect(() => {
    const labelsPane = map.getPane('labelsPane')!;

    const updateClip = () => {
      const points = PORTUGAL_POLYGON.map(([lng, lat]) => {
        const p = map.latLngToLayerPoint([lat, lng]);
        return `${p.x}px ${p.y}px`;
      }).join(', ');
      labelsPane.style.clipPath = `polygon(${points})`;
    };

    map.on('move zoom viewreset', updateClip);
    updateClip();

    return () => { map.off('move zoom viewreset', updateClip); };
  }, [map]);

  return null;
};

// Fires onClick only when the click is within Portugal's borders
const PortugalClickGuard = ({ onClick }: { onClick: (e: LeafletMouseEvent) => void }) => {
  useMapEvents({
    click(e) {
      if (isInPortugal(e.latlng.lat, e.latlng.lng)) {
        onClick(e);
      }
    },
  });
  return null;
};

const PORTUGAL_CENTER: [number, number] = [39.5, -8.0];
const PORTUGAL_ZOOM = 7;

const FullMap = styled(MapContainer)`
  width: 100%;
  height: 100vh;
`;

type Conservation = 'conservado' | 'degradado' | 'ruinas'
type VisitState   = 'visitado' | 'nearby' | 'nao-visitado'

type Difficulty   = 1 | 2 | 3

const MARKER_SIZES: Record<Difficulty, [number, number]> = {
  1: [28, 37],
  2: [40, 52],
  3: [54, 70],
}

const getMarkerIcon = (conservation: Conservation, visit: VisitState, difficulty: Difficulty) =>
  {
    const [w, h] = MARKER_SIZES[difficulty];
  return L.icon({
    iconUrl: `/assets/markers/marker-${conservation}-${visit}.svg`,
    iconSize:    [w, h],
    iconAnchor:  [w/2, h],
    popupAnchor: [0, -h],
  })
  }

export const Map = () => {
  const [border, setBorder] = useState<GeoJsonObject | null>(null);

  useEffect(() => {
    fetch(PORTUGAL_GEOJSON_URL)
      .then(r => r.json())
      .then(setBorder);
  }, []);

  return (
    <FullMap center={PORTUGAL_CENTER} zoom={PORTUGAL_ZOOM} zoomControl={false} attributionControl={false}>
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <TileLayer
        url="https://tiles.stadiamaps.com/tiles/stamen_toner_labels/{z}/{x}/{y}.png"
        opacity={0.6}
        pane="labelsPane"
      />
      <PortugalLabelsLayer />
      <PortugalClickGuard onClick={e => console.log('Clique em Portugal:', e.latlng)} />
      {border && (
        <GeoJSON
          data={border}
          pathOptions={{
            color: '#C9A84C',
            weight: 2.5,
            fillColor: '#C9A84C',
            fillOpacity: 0.08,
          }}
        />
      )}
      <MedievalZoomControl />
      <Attribution>
        Map tiles by <a href="https://stamen.com">Stamen Design</a>, CC BY 3.0 &mdash; Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>
      </Attribution>
    </FullMap>
  );
};
