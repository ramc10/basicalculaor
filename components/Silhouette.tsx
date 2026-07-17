function hashHue(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash % 360;
}

export function Silhouette({
  id,
  size = 48,
  className = "",
}: {
  id: string;
  size?: number;
  className?: string;
}) {
  const hue = hashHue(id);
  const color = `hsl(${hue} 40% 55%)`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      aria-hidden
    >
      <circle cx="24" cy="24" r="24" fill={color} opacity={0.18} />
      <circle cx="24" cy="18" r="8" fill={color} opacity={0.55} />
      <path
        d="M8 42c0-9 7-15 16-15s16 6 16 15"
        fill={color}
        opacity={0.55}
      />
    </svg>
  );
}
