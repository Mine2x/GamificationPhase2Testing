import { Badge } from "@/components/ui/badge";
import { Flame } from "lucide-react";

export default function FieryRankBadge({ rank }: { rank: number }) {
  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return {
          bgClass: "bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500",
          textClass: "text-white",
          shadowClass: "shadow-lg shadow-orange-500/50",
          flameColor: "text-yellow-200",
        };
      case 2:
        return {
          bgClass: "bg-gradient-to-r from-gray-300 via-gray-400 to-gray-500",
          textClass: "text-white",
          shadowClass: "shadow-lg shadow-gray-400/50",
          flameColor: "text-gray-200",
        };
      case 3:
        return {
          bgClass:
            "bg-gradient-to-r from-orange-400 via-amber-500 to-orange-600",
          textClass: "text-white",
          shadowClass: "shadow-lg shadow-amber-500/50",
          flameColor: "text-orange-200",
        };
      default:
        return {
          bgClass: "bg-gradient-to-r from-slate-800 to-slate-900",
          textClass: "text-white",
          shadowClass: "shadow-md shadow-slate-400/30",
          flameColor: "text-slate-900",
        };
    }
  };

  const style = getRankStyle(rank);

  return (
    <div className="relative">
      <Badge
        variant="outline"
        className={`${style.bgClass} ${style.textClass} ${style.shadowClass} border-0 px-3 py-1 font-bold text-sm relative overflow-hidden animate-subtle-pulse`}
      >
        {/* Flame effect overlay */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-transparent via-white/20 to-white/40 "></div>
        </div>

        {/* Flame icon for top 3 */}
        {rank <= 3 && (
          <Flame
            className={`w-3 h-3 mr-1 ${style.flameColor}`}
            style={{ animationDuration: "1.5s" }}
          />
        )}

        <span className="relative z-10">#{rank}</span>

        {/* Additional flame particles for rank 1 */}
        {rank === 1 && (
          <>
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-300 rounded-full animate-subtle-pulse opacity-75"></div>
            <div
              className="absolute -top-1 -left-1 w-1 h-1 bg-orange-400 rounded-full animate-ping opacity-75"
              style={{ animationDelay: "0.5s" }}
            ></div>
          </>
        )}
      </Badge>

      {/* Glow effect for top ranks */}
      {rank <= 3 && (
        <div
          className={`absolute inset-0 rounded-full blur-sm ${style.bgClass} opacity-30 -z-10 animate-subtle-pulse`}
        ></div>
      )}
    </div>
  );
}
