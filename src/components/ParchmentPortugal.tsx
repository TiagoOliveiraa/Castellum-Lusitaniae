import { useMemo } from 'react';
import L from 'leaflet';
import { Pane, Polygon } from 'react-leaflet';
import { PARCHMENT_PALETTE } from '../utils/mapPalette';
import { PORTUGAL_MASK, PORTUGAL_OUTLINE, PORTUGAL_WATERLINES } from '../utils/portugal';

const LAND_PANE = 'portugalLand';
const PAPER_PANE = 'parchmentPaper';

const LAND_STYLE = { zIndex: 150, pointerEvents: 'none' as const };
const PAPER_STYLE = { zIndex: 250, pointerEvents: 'none' as const };

const createRenderer = (pane: string) => L.svg({ pane, padding: 1 });

export const ParchmentPortugal = () => {
  const landRenderer = useMemo(() => createRenderer(LAND_PANE), []);
  const paperRenderer = useMemo(() => createRenderer(PAPER_PANE), []);

  return (
    <>
      <Pane name={LAND_PANE} style={LAND_STYLE}>
        <Polygon
          positions={PORTUGAL_OUTLINE}
          renderer={landRenderer}
          interactive={false}
          pathOptions={{ stroke: false, fillColor: PARCHMENT_PALETTE.land, fillOpacity: 1 }}
        />
      </Pane>
      <Pane name={PAPER_PANE} style={PAPER_STYLE}>
        <Polygon
          positions={PORTUGAL_MASK}
          renderer={paperRenderer}
          interactive={false}
          pathOptions={{ stroke: false, fillColor: PARCHMENT_PALETTE.paper, fillOpacity: 1 }}
        />
        {PORTUGAL_WATERLINES.map((line, index) => (
          <Polygon
            key={index}
            positions={line}
            renderer={paperRenderer}
            interactive={false}
            pathOptions={{
              color: PARCHMENT_PALETTE.ink,
              weight: 1,
              opacity: 0.4 - index * 0.12,
              fill: false,
            }}
          />
        ))}
        <Polygon
          positions={PORTUGAL_OUTLINE}
          renderer={paperRenderer}
          interactive={false}
          pathOptions={{ color: PARCHMENT_PALETTE.ink, weight: 2, fill: false }}
        />
      </Pane>
    </>
  );
};
