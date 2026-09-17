import { Star } from "lucide-react";

export default function Stars({ value = 0, size = 18, onChange, interactive = false, testIdPrefix = "star" }) {
  return (
    <div className="flex items-center gap-1" data-testid={`${testIdPrefix}-stars`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const active = i <= value;
        const Cmp = (
          <Star
            size={size}
            strokeWidth={1.5}
            className={`transition-colors ${active ? "text-[#E25A1C] fill-[#E25A1C]" : "text-slate-300"} ${interactive ? "cursor-pointer hover:text-[#E25A1C]" : ""}`}
          />
        );
        return interactive ? (
          <button
            type="button"
            key={i}
            onClick={() => onChange && onChange(i)}
            aria-label={`${i} star`}
            data-testid={`${testIdPrefix}-set-${i}`}
            className="p-0 bg-transparent border-0"
          >
            {Cmp}
          </button>
        ) : (
          <span key={i}>{Cmp}</span>
        );
      })}
    </div>
  );
}
