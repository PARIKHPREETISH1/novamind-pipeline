import { Brain } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AIInsightCardProps {
  summaries: string[];
}

export function AIInsightCard({ summaries }: AIInsightCardProps) {
  const uniqueSummaries = [...new Set(summaries.filter(Boolean))];

  if (uniqueSummaries.length === 0) return null;

  return (
    <Card className="border-purple-200 bg-purple-50/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-purple-800">
          <Brain className="h-5 w-5" />
          AI Performance Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-64 overflow-y-auto">
          {uniqueSummaries.map((summary, i) => (
            <p key={i} className="text-sm leading-relaxed text-purple-900">
              {summary}
            </p>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
