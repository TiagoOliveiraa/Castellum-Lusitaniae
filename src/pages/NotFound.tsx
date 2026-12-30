import styled, { keyframes, createGlobalStyle } from 'styled-components';

const GlobalFonts = createGlobalStyle`
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;1,400;0,600&display=swap');
`;

const flicker = keyframes`
  0%, 100% { opacity: 1; }
  45% { opacity: 0.9; }
  46% { opacity: 0.6; }
  47% { opacity: 0.9; }
  80% { opacity: 0.85; }
  81% { opacity: 1; }
`;

const floatUp = keyframes`
  0% { transform: translateY(0px) rotate(-1deg); opacity: 0.7; }
  50% { transform: translateY(-8px) rotate(1deg); opacity: 1; }
  100% { transform: translateY(0px) rotate(-1deg); opacity: 0.7; }
`;

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.4; }
  50% { transform: scale(1.15); opacity: 0.7; }
`;

const mistDrift = keyframes`
  0% { transform: translateX(-5%) scaleY(1); opacity: 0.18; }
  50% { transform: translateX(3%) scaleY(1.08); opacity: 0.25; }
  100% { transform: translateX(-5%) scaleY(1); opacity: 0.18; }
`;

const Wrapper = styled.div`
  min-height: 100dvh;
  width: 100%;
  background-color: #1a1209;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 40px 24px;
  box-sizing: border-box;
`;

const Stars = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    radial-gradient(1px 1px at 15% 12%, #f5e6c855 0%, transparent 100%),
    radial-gradient(1px 1px at 72% 8%, #f5e6c844 0%, transparent 100%),
    radial-gradient(1.5px 1.5px at 35% 5%, #c9a84c66 0%, transparent 100%),
    radial-gradient(1px 1px at 88% 18%, #f5e6c833 0%, transparent 100%),
    radial-gradient(1px 1px at 52% 3%, #f5e6c855 0%, transparent 100%),
    radial-gradient(1px 1px at 8% 30%, #f5e6c822 0%, transparent 100%),
    radial-gradient(1.5px 1.5px at 94% 35%, #c9a84c44 0%, transparent 100%),
    radial-gradient(1px 1px at 28% 22%, #f5e6c833 0%, transparent 100%),
    radial-gradient(1px 1px at 63% 15%, #f5e6c844 0%, transparent 100%),
    radial-gradient(1px 1px at 45% 28%, #f5e6c822 0%, transparent 100%);
`;

const Mist = styled.div`
  position: absolute;
  bottom: 0;
  left: -10%;
  width: 120%;
  height: 220px;
  background: radial-gradient(ellipse 80% 100% at 50% 100%, #2c1f0e 0%, transparent 70%);
  animation: ${mistDrift} 9s ease-in-out infinite;
  pointer-events: none;
`;

const MistTop = styled.div`
  position: absolute;
  top: 0;
  left: -10%;
  width: 120%;
  height: 160px;
  background: radial-gradient(ellipse 80% 100% at 50% 0%, #2c1f0e88 0%, transparent 70%);
  pointer-events: none;
`;

const CastleSvg = styled.div`
  animation: ${floatUp} 6s ease-in-out infinite;
  margin-bottom: 32px;
  position: relative;
  z-index: 2;
`;

const GlowRing = styled.div`
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: radial-gradient(ellipse, #c9a84c18 0%, transparent 70%);
  animation: ${pulse} 4s ease-in-out infinite;
  pointer-events: none;
`;

const ErrorCode = styled.div`
  font-family: 'Cinzel', serif;
  font-size: clamp(72px, 14vw, 120px);
  font-weight: 700;
  color: #c9a84c;
  line-height: 1;
  letter-spacing: 0.12em;
  position: relative;
  z-index: 2;
  animation:
    ${fadeInUp} 0.8s ease both,
    ${flicker} 8s ease-in-out 2s infinite;
  text-shadow: 0 0 40px #c9a84c33;
  margin-bottom: 4px;
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 16px 0;
  width: 100%;
  max-width: 480px;
  z-index: 2;
  animation: ${fadeInUp} 0.9s ease 0.1s both;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: linear-gradient(to right, transparent, #c9a84c66);
  }
  &::after {
    background: linear-gradient(to left, transparent, #c9a84c66);
  }
`;

const DiamondIcon = styled.div`
  width: 8px;
  height: 8px;
  background: #c9a84c;
  transform: rotate(45deg);
  flex-shrink: 0;
`;

const Title = styled.h1`
  font-family: 'Cinzel', serif;
  font-size: clamp(18px, 4vw, 26px);
  font-weight: 600;
  color: #f5e6c8;
  text-align: center;
  margin: 0 0 16px;
  letter-spacing: 0.06em;
  z-index: 2;
  animation: ${fadeInUp} 1s ease 0.2s both;
`;

const Subtitle = styled.p`
  font-family: 'Crimson Text', serif;
  font-style: italic;
  font-size: clamp(16px, 3vw, 20px);
  color: #c4a882;
  text-align: center;
  max-width: 440px;
  line-height: 1.7;
  margin: 0 0 40px;
  z-index: 2;
  animation: ${fadeInUp} 1s ease 0.35s both;
`;

const ButtonRow = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  z-index: 2;
  animation: ${fadeInUp} 1s ease 0.5s both;
`;

const BtnPrimary = styled.button`
  font-family: 'Cinzel', serif;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #1a1209;
  background: #c9a84c;
  border: none;
  border-radius: 6px;
  padding: 13px 28px;
  cursor: pointer;
  transition:
    background 0.2s,
    transform 0.15s;

  &:hover {
    background: #f0c040;
    transform: translateY(-2px);
  }
  &:active {
    transform: translateY(0);
  }
`;

const BtnGhost = styled.button`
  font-family: 'Cinzel', serif;
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0.06em;
  color: #c9a84c;
  background: transparent;
  border: 1px solid #c9a84c55;
  border-radius: 6px;
  padding: 13px 28px;
  cursor: pointer;
  transition:
    border-color 0.2s,
    color 0.2s,
    transform 0.15s;

  &:hover {
    border-color: #c9a84caa;
    color: #f0c040;
    transform: translateY(-2px);
  }
  &:active {
    transform: translateY(0);
  }
`;

const Torch = styled.div<{ side: 'left' | 'right' }>`
  position: absolute;
  bottom: 80px;
  ${({ side }) => (side === 'left' ? 'left: 5%;' : 'right: 5%;')}
  z-index: 2;
  opacity: 0.6;

  @media (max-width: 600px) {
    display: none;
  }
`;

const Flame = styled.div`
  animation: ${flicker} 1.8s ease-in-out infinite;
`;

export function NotFound() {
  const handleGoHome = () => {
    window.location.href = '/';
  };

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <>
      <GlobalFonts />
      <Wrapper>
        <Stars />
        <MistTop />

        <Torch side="left">
          <Flame>
            <svg
              width="28"
              height="60"
              viewBox="0 0 28 60"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="10" y="38" width="8" height="22" rx="2" fill="#5C4A2A" />
              <ellipse cx="14" cy="36" rx="5" ry="6" fill="#8B7355" />
              <path
                d="M14 30 C10 24 8 18 14 12 C16 16 18 14 16 10 C22 14 22 24 18 30 C16 26 14 28 14 30Z"
                fill="#C9A84C"
              />
              <path
                d="M14 28 C12 23 11 19 14 15 C15 18 16 17 15 14 C19 17 19 23 17 28 C16 25 14 26 14 28Z"
                fill="#F0C040"
              />
              <path d="M14 26 C13 23 13 21 14 18 C15 21 15 23 14 26Z" fill="#F5E6C8" />
            </svg>
          </Flame>
        </Torch>

        <Torch side="right">
          <Flame>
            <svg
              width="28"
              height="60"
              viewBox="0 0 28 60"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="10" y="38" width="8" height="22" rx="2" fill="#5C4A2A" />
              <ellipse cx="14" cy="36" rx="5" ry="6" fill="#8B7355" />
              <path
                d="M14 30 C10 24 8 18 14 12 C16 16 18 14 16 10 C22 14 22 24 18 30 C16 26 14 28 14 30Z"
                fill="#C9A84C"
              />
              <path
                d="M14 28 C12 23 11 19 14 15 C15 18 16 17 15 14 C19 17 19 23 17 28 C16 25 14 26 14 28Z"
                fill="#F0C040"
              />
              <path d="M14 26 C13 23 13 21 14 18 C15 21 15 23 14 26Z" fill="#F5E6C8" />
            </svg>
          </Flame>
        </Torch>

        <CastleSvg>
          <GlowRing />
          <svg
            width="160"
            height="150"
            viewBox="0 0 160 150"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Battlements left tower */}
            <rect x="8" y="20" width="10" height="12" rx="1" fill="#5C4A2A" />
            <rect x="22" y="20" width="10" height="12" rx="1" fill="#5C4A2A" />
            <rect x="8" y="32" width="24" height="50" rx="1" fill="#8B7355" />
            <rect x="10" y="38" width="6" height="9" rx="1" fill="#1A1209" />

            {/* Main tower center */}
            <rect x="50" y="4" width="12" height="14" rx="1" fill="#5C4A2A" />
            <rect x="66" y="4" width="12" height="14" rx="1" fill="#5C4A2A" />
            <rect x="82" y="4" width="12" height="14" rx="1" fill="#5C4A2A" />
            <rect x="50" y="18" width="60" height="70" rx="1" fill="#8B7355" />
            <rect x="58" y="28" width="14" height="18" rx="2" fill="#1A1209" />
            <rect x="88" y="28" width="14" height="18" rx="2" fill="#1A1209" />
            {/* Gate arch */}
            <path d="M68 88 L68 70 Q80 60 92 70 L92 88Z" fill="#1A1209" />

            {/* Battlements right tower */}
            <rect x="122" y="20" width="10" height="12" rx="1" fill="#5C4A2A" />
            <rect x="136" y="20" width="10" height="12" rx="1" fill="#5C4A2A" />
            <rect x="122" y="32" width="26" height="50" rx="1" fill="#8B7355" />
            <rect x="134" y="38" width="6" height="9" rx="1" fill="#1A1209" />

            {/* Connecting walls */}
            <rect x="32" y="55" width="18" height="27" fill="#8B7355" />
            <rect x="110" y="55" width="12" height="27" fill="#8B7355" />

            {/* Base ground */}
            <rect x="0" y="88" width="160" height="14" rx="2" fill="#5C4A2A" />

            {/* Golden flag */}
            <line x1="80" y1="4" x2="80" y2="0" stroke="#C9A84C" strokeWidth="1.5" />
            <path d="M80 0 L94 5 L80 10Z" fill="#C9A84C" />

            {/* Cracks - ruined effect */}
            <path d="M30 40 L26 55 L32 60" stroke="#1A120966" strokeWidth="1" fill="none" />
            <path d="M130 45 L134 58 L128 65" stroke="#1A120966" strokeWidth="1" fill="none" />
            <path d="M60 50 L58 64" stroke="#1A120944" strokeWidth="0.8" fill="none" />

            {/* Fog wisps at base */}
            <ellipse cx="40" cy="100" rx="30" ry="6" fill="#9E9E8F11" />
            <ellipse cx="120" cy="102" rx="25" ry="5" fill="#9E9E8F11" />
            <ellipse cx="80" cy="105" rx="50" ry="8" fill="#2C1F0E66" />
          </svg>
        </CastleSvg>

        <ErrorCode>404</ErrorCode>

        <Divider>
          <DiamondIcon />
        </Divider>

        <Title>Território Desconhecido</Title>

        <Subtitle>
          "Este lugar não figura em nenhum mapa do reino,
          <br />
          cavaleiro. As brumas engoliriam quem por aqui se aventurasse."
        </Subtitle>

        <ButtonRow>
          <BtnPrimary onClick={handleGoHome}>⚔ Regressar ao Reino</BtnPrimary>
          <BtnGhost onClick={handleGoBack}>← Recuar no Caminho</BtnGhost>
        </ButtonRow>

        <Mist />
      </Wrapper>
    </>
  );
}
