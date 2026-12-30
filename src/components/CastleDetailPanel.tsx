import { useEffect, useReducer } from 'react';
import styled, { css } from 'styled-components';
import { useIsPhone } from '../hooks/useIsPhone';
import { useCastleSelectionStore } from '../store/useCastleSelectionStore';
import { useCastleStore } from '../store/useCastleStore';
import { useVisitStore } from '../store/useVisitStore';
import type { Castle } from '../store/types';
import { DESKTOP_PANEL_WIDTH_PX } from '../utils/detailLayout';
import { PANEL_PALETTE } from '../utils/castleDetailPalette';
import { getVisitState, type VisitState } from '../utils/markers';
import { CastleDetailView } from './CastleDetailView';

type PanelProps = { $phone: boolean; $open: boolean };

const Panel = styled.aside<PanelProps>`
  position: fixed;
  z-index: 1100;
  overflow-y: auto;
  background: #1a1209;
  color: #e8d9b0;
  scrollbar-width: thin;
  scrollbar-color: ${PANEL_PALETTE.title}66 transparent;
  transition: transform 300ms ease;

  ${({ $phone, $open }) =>
    $phone
      ? css`
          left: 0;
          right: 0;
          bottom: 0;
          max-height: 85vh;
          border-top: 1px solid #c9a84c66;
          border-radius: 12px 12px 0 0;
          transform: translateY(${$open ? '0' : '100%'});
        `
      : css`
          top: 0;
          right: 0;
          bottom: 0;
          overflow: hidden;
          width: ${DESKTOP_PANEL_WIDTH_PX}px;
          border-left: 1px solid #c9a84c66;
          border-radius: 12px 0 0 12px;
          transform: translateX(${$open ? '0' : '100%'});
        `}

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

type CastleDetailPanelViewProps = {
  castle: Castle | null;
  visitState: VisitState;
  isOpen: boolean;
  isPhone: boolean;
  now: Date;
  onClose: () => void;
};

export const CastleDetailPanelView = ({
  castle,
  visitState,
  isOpen,
  isPhone,
  now,
  onClose,
}: CastleDetailPanelViewProps) => (
  <Panel $phone={isPhone} $open={isOpen} inert={!isOpen} aria-label="Castle details">
    {castle && (
      <CastleDetailView
        castle={castle}
        visitState={visitState}
        now={now}
        isPhone={isPhone}
        onClose={onClose}
      />
    )}
  </Panel>
);

export const CastleDetailPanel = () => {
  const castleId = useCastleSelectionStore((state) => state.castleId);
  const isOpen = useCastleSelectionStore((state) => state.isOpen);
  const close = useCastleSelectionStore((state) => state.close);
  const castles = useCastleStore((state) => state.castles);
  const visited = useVisitStore((state) => state.visited);
  const isPhone = useIsPhone();
  const [, refreshClock] = useReducer((count: number) => count + 1, 0);

  useEffect(() => {
    if (!isOpen) return;
    const tick = window.setInterval(refreshClock, 30_000);
    return () => window.clearInterval(tick);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, close]);

  const castle = castles.find((item) => item.id === castleId) ?? null;
  const visitedIds = new Set(visited.map((visit) => visit.castleId));
  const visitState = castle ? getVisitState(castle, visitedIds) : 'nao-visitado';

  return (
    <CastleDetailPanelView
      castle={castle}
      visitState={visitState}
      isOpen={isOpen}
      isPhone={isPhone}
      now={new Date()}
      onClose={close}
    />
  );
};
