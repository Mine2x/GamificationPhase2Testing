import { Button } from "@/components/ui/button";
import { LeaderboardSelectorProps } from "./types";

export default function LeaderboardSelector({
  data,
  tabs,
  activeIndex,
  setActiveIndexAction,
}: LeaderboardSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-6 justify-center">
      {tabs.map((tab, index) => (
        <Button
          key={index}
          variant={activeIndex === index ? "default" : "ghost"}
          onClick={() => setActiveIndexAction(index)}
          className={`px-4 py-2 rounded-full transition-all ${
            activeIndex === index
              ? "bg-white text-black shadow-lg"
              : "text-white hover:bg-white/10 border border-white/20"
          }`}
        >
          {tab === "All" ? "All" : data[tab]?.displayName || tab}
        </Button>
      ))}
    </div>
  );
}
