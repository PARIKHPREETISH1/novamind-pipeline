import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Persona } from "@/types";

const personaConfig: Record<Persona, { label: string; className: string }> = {
  STRATEGIST: {
    label: "Strategist",
    className: "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100",
  },
  BUILDER: {
    label: "Builder",
    className: "bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-100",
  },
  EXPLORER: {
    label: "Explorer",
    className: "bg-green-100 text-green-800 border-green-200 hover:bg-green-100",
  },
};

export function PersonaBadge({ persona }: { persona: Persona }) {
  const config = personaConfig[persona];
  return (
    <Badge variant="outline" className={cn(config.className)}>
      {config.label}
    </Badge>
  );
}
