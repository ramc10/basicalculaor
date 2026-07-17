export function BalanceMeter({ playerCount, mafia }: { playerCount: number; mafia: number }) {
  const ratio = playerCount > 0 ? mafia / playerCount : 0;

  let label = "Town-favored";
  let color = "bg-villager";
  if (ratio > 0.3) {
    label = "Mafia-favored ⚠";
    color = "bg-accent";
  } else if (ratio > 0.22) {
    label = "Balanced ✓";
    color = "bg-doctor";
  }

  const pct = Math.min(100, Math.round(ratio * 200));

  return (
    <div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div className={`h-full ${color} transition-all duration-300`} style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
  );
}
