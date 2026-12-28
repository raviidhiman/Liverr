import Icon from "./Icons";
export default function Stars({ rating = 0, count, size = 13 }) {
  const r = Number(rating) || 0;
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Icon name="star" size={size} filled className="text-[#b97a12]" />
      <span className="font-medium tabular-nums">{r > 0 ? r.toFixed(1) : "New"}</span>
      {count !== undefined && r > 0 && <span className="text-ink-mute tabular-nums">({count})</span>}
    </span>
  );
}
