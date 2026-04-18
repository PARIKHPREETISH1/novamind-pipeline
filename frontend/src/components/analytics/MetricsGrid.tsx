import { TrendingUp, MousePointer, UserMinus, Trophy } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Persona } from "@/types";

interface MetricsGridProps {
  totalCampaigns: number;
  avgOpenRate: number;
  avgClickRate: number;
  bestPerformingPersona: Persona;
}

export function MetricsGrid({
  totalCampaigns,
  avgOpenRate,
  avgClickRate,
  bestPerformingPersona,
}: MetricsGridProps) {
  const cards = [
    {
      label: "Total Campaigns",
      value: totalCampaigns.toString(),
      icon: TrendingUp,
      color: "text-purple-600 bg-purple-50",
    },
    {
      label: "Avg Open Rate",
      value: `${(avgOpenRate * 100).toFixed(1)}%`,
      icon: TrendingUp,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Avg Click Rate",
      value: `${(avgClickRate * 100).toFixed(1)}%`,
      icon: MousePointer,
      color: "text-green-600 bg-green-50",
    },
    {
      label: "Best Persona",
      value: bestPerformingPersona,
      icon: Trophy,
      color: "text-amber-600 bg-amber-50",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="flex items-center gap-4 p-5">
            <div className={`rounded-lg p-2.5 ${card.color}`}>
              <card.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-xl font-bold">{card.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
