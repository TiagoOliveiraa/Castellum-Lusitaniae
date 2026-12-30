import { useState } from 'react';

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

export const CastleImage = ({ src, alt }: CastleImageProps) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div data-testid="castle-image-placeholder" role="img" aria-label={alt} style={frameStyle} />
    );
  }

  return <img src={src} alt={alt} style={frameStyle} onError={() => setFailed(true)} />;
};
