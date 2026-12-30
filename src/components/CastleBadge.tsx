type CastleBadgeProps = {
  label: string;
  colour: string;
};

export const CastleBadge = ({ label, colour }: CastleBadgeProps) => (
  <span
    style={{
      display: 'inline-block',
      padding: '2px 10px',
      border: `1px solid ${colour}`,
      borderRadius: 999,
      color: colour,
      fontFamily: 'Georgia, serif',
      fontSize: 12,
    }}
  >
    {label}
  </span>
);
