type CastleBadgeProps = {
  label: string;
  colour: string;
};

export const CastleBadge = ({ label, colour }: CastleBadgeProps) => (
  <span
    style={{
      display: 'inline-block',
      padding: '3px 10px',
      background: `${colour}1a`,
      border: `1px solid ${colour}4d`,
      borderRadius: 999,
      color: colour,
      fontSize: 12,
      lineHeight: 1.5,
    }}
  >
    {label}
  </span>
);
