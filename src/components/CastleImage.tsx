import { useState } from 'react';
import { Castle } from 'lucide-react';
import { PANEL_PALETTE } from '../utils/castleDetailPalette';

type CastleImageProps = {
  src?: string;
  alt: string;
};

const frameStyle = {
  display: 'block',
  width: '100%',
  aspectRatio: '16 / 9',
  objectFit: 'cover' as const,
  background: '#2a1e0a',
};

const placeholderStyle = {
  ...frameStyle,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: `${PANEL_PALETTE.title}59`,
};

export const CastleImage = ({ src, alt }: CastleImageProps) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        data-testid="castle-image-placeholder"
        role="img"
        aria-label={alt}
        style={placeholderStyle}
      >
        <Castle size={72} strokeWidth={1} aria-hidden="true" />
      </div>
    );
  }

  return <img src={src} alt={alt} style={frameStyle} onError={() => setFailed(true)} />;
};
