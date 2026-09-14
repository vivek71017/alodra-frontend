import { Star } from "lucide-react";

export function StarRating({
  value,
  size = 14,
  onChange,
}: {
  value: number;
  size?: number;
  onChange?: (value: number) => void;
}) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex items-center gap-0.5">
      {stars.map((s) => (
        <button
          key={s}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(s)}
          className={onChange ? "cursor-pointer" : "cursor-default"}
          aria-label={`${s} star${s > 1 ? "s" : ""}`}
        >
          <Star size={size} className={s <= Math.round(value) ? "fill-clay text-clay" : "text-line"} />
        </button>
      ))}
    </div>
  );
}
