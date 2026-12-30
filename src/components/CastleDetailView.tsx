import { ExternalLink, MapPin, ScrollText, X } from 'lucide-react';
import styled, { css } from 'styled-components';
import type { Castle } from '../store/types';
import type { VisitState } from '../utils/markers';
import { CONSERVATION_COLOUR, PANEL_PALETTE, PANEL_SERIF } from '../utils/castleDetailPalette';
import { calculateXp } from '../utils/xp';
import { CastleBadge } from './CastleBadge';
import { CastleImage } from './CastleImage';
import { OpeningStatus } from './OpeningStatus';
import { getOpeningStatus, getTodayHours } from '../utils/openingHours';
import { CastlePopupContent } from './CastlePopupContent';

type CastleDetailViewProps = {
  castle: Castle;
  visitState: VisitState;
  now: Date;
  isPhone: boolean;
  onClose: () => void;
};

const DIFFICULTY_LABEL: Record<Castle['difficulty'], string> = {
  fácil: 'Easy',
  moderado: 'Moderate',
  difícil: 'Hard',
};

const CloseBar = styled.div`
  position: sticky;
  top: 12px;
  z-index: 1;
  height: 0;
  display: flex;
  justify-content: flex-end;
  padding-right: 12px;
`;

const CloseButton = styled.button`
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${PANEL_PALETTE.ground};
  border: 1px solid ${PANEL_PALETTE.title}66;
  border-radius: 50%;
  color: ${PANEL_PALETTE.title};
  box-shadow: 0 2px 8px #0006;
  cursor: pointer;
  transition:
    background-color 160ms ease,
    color 160ms ease,
    transform 160ms ease;

  @media (hover: hover) {
    &:hover {
      background: ${PANEL_PALETTE.title};
      color: ${PANEL_PALETTE.ground};
    }
  }

  &:active {
    transform: scale(0.94);
  }

  &:focus-visible {
    outline: 2px solid ${PANEL_PALETTE.text};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Layout = styled.div<{ $phone: boolean }>`
  ${({ $phone }) =>
    !$phone &&
    css`
      display: flex;
      flex-direction: column;
      height: 100%;
    `}
`;

const Content = styled.div<{ $phone: boolean }>`
  ${({ $phone }) =>
    !$phone &&
    css`
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: ${PANEL_PALETTE.title}66 transparent;
    `}
`;

const Footer = styled.footer`
  flex-shrink: 0;
  padding: 16px 20px;
  border-top: 1px solid ${PANEL_PALETTE.title}66;
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px 20px 28px;
  font-size: 15px;
  line-height: 1.6;
`;

const Identity = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Place = styled.p`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: ${PANEL_PALETTE.muted};
`;

const Facts = styled.dl`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  padding: 14px 0;
  border-top: 1px solid ${PANEL_PALETTE.title}33;
  border-bottom: 1px solid ${PANEL_PALETTE.title}33;

  dt {
    font-size: 12px;
    color: ${PANEL_PALETTE.muted};
  }

  dd {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }
`;

const SectionTitle = styled.h3`
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: ${PANEL_SERIF};
  font-size: 16px;
  line-height: 1.4;
  color: ${PANEL_PALETTE.title};
`;

const Curiosities = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
  padding: 0;
  list-style: none;

  li {
    padding-left: 14px;
    border-left: 2px solid ${PANEL_PALETTE.title}4d;
  }
`;

const CheckInButton = styled.button`
  width: 100%;
  min-height: 48px;
  background: ${PANEL_PALETTE.title}1a;
  border: 1px dashed ${PANEL_PALETTE.title}80;
  border-radius: 8px;
  color: ${PANEL_PALETTE.title};
  font: inherit;
  font-weight: 600;
  cursor: not-allowed;
`;

const ComingSoon = styled.p`
  margin-top: 6px;
  font-size: 13px;
  text-align: center;
  color: ${PANEL_PALETTE.muted};
`;

const WebsiteLink = styled.a`
  display: inline-flex;
  align-items: center;
  align-self: center;
  gap: 8px;
  min-height: 44px;
  color: ${PANEL_PALETTE.title};
  text-decoration: underline;
  text-decoration-color: ${PANEL_PALETTE.title}66;
  text-underline-offset: 4px;
  transition: text-decoration-color 160ms ease;

  &:hover {
    text-decoration-color: currentColor;
  }

  &:focus-visible {
    outline: 2px solid ${PANEL_PALETTE.text};
    outline-offset: 2px;
    border-radius: 4px;
  }
`;

const CheckIn = () => (
  <>
    <CheckInButton type="button" disabled>
      Check in
    </CheckInButton>
    <ComingSoon>Coming soon</ComingSoon>
  </>
);

export const CastleDetailView = ({
  castle,
  visitState,
  now,
  isPhone,
  onClose,
}: CastleDetailViewProps) => (
  <Layout $phone={isPhone}>
    <Content $phone={isPhone}>
      <CloseBar>
        <CloseButton type="button" aria-label="Close castle details" onClick={onClose}>
          <X size={20} strokeWidth={1.75} aria-hidden="true" />
        </CloseButton>
      </CloseBar>
      <CastleImage key={castle.id} src={castle.images[0]} alt={castle.name} />
      <Body>
        <Identity>
          <CastlePopupContent name={castle.name} visitState={visitState} />
          <Place>
            <MapPin size={16} strokeWidth={1.75} aria-hidden="true" />
            {castle.district}
          </Place>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <CastleBadge label={castle.period} colour={PANEL_PALETTE.title} />
            <CastleBadge
              label={castle.conservationState}
              colour={CONSERVATION_COLOUR[castle.conservationState]}
            />
          </div>
        </Identity>
        <OpeningStatus
          status={getOpeningStatus(castle.openingHours, now)}
          now={now}
          todayHours={getTodayHours(castle.openingHours, now)}
        />
        <Facts>
          <div>
            <dt>Difficulty</dt>
            <dd>{DIFFICULTY_LABEL[castle.difficulty]}</dd>
          </div>
          <div>
            <dt>Estimated visit</dt>
            <dd>{`${castle.visitDuration} min`}</dd>
          </div>
          <div>
            <dt>Reward</dt>
            <dd style={{ color: PANEL_PALETTE.title }}>{`${calculateXp(castle)} XP`}</dd>
          </div>
        </Facts>
        <p>{castle.description}</p>
        <div>
          <SectionTitle>
            <ScrollText size={18} strokeWidth={1.75} aria-hidden="true" />
            Curiosities
          </SectionTitle>
          <Curiosities>
            {castle.curiosities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </Curiosities>
        </div>
        {isPhone && (
          <div>
            <CheckIn />
          </div>
        )}
        {castle.website && (
          <WebsiteLink href={castle.website} target="_blank" rel="noopener noreferrer">
            Official website
            <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
          </WebsiteLink>
        )}
      </Body>
    </Content>
    {!isPhone && (
      <Footer>
        <CheckIn />
      </Footer>
    )}
  </Layout>
);
