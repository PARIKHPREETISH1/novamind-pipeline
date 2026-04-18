import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { Header } from "@/components/layout/Header";
import { MetricsGrid } from "@/components/analytics/MetricsGrid";
import { AIInsightCard } from "@/components/analytics/AIInsightCard";
import { TopicSuggestions } from "@/components/analytics/TopicSuggestions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnalyticsSummary } from "@/api/analytics";
import { useTopicSuggestions } from "@/api/analytics";

export default function Analytics() {
  const { data: summary, isLoading } = useAnalyticsSummary();
  const { data: topicsData, isLoading: topicsLoading } = useTopicSuggestions();

  if (isLoading) {
    return (
      <PageWrapper>
        <Header title="Analytics" description="Performance insights across all campaigns" />
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </PageWrapper>
    );
  }

  if (!summary || summary.totalCampaigns === 0) {
    return (
      <PageWrapper>
        <Header title="Analytics" description="Performance insights across all campaigns" />
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-20">
          <BarChart3 className="h-12 w-12 text-gray-300" />
          <p className="mt-3 font-medium text-gray-500">No analytics data yet</p>
          <p className="mt-1 text-sm text-gray-400">
            Send your first campaign to start tracking performance
          </p>
        </div>
      </PageWrapper>
    );
  }

  // Build grouped bar chart data for last 10 campaigns
  const barChartData = summary.campaignHistory.slice(0, 10).map((c) => {
    const row: Record<string, string | number> = { topic: c.topic.slice(0, 20) + "..." };
    for (const m of c.metrics) {
      row[`${m.persona} Open`] = parseFloat((m.openRate * 100).toFixed(1));
      row[`${m.persona} Click`] = parseFloat((m.clickRate * 100).toFixed(1));
    }
    return row;
  });

  // Build line chart data for open rate trend
  const lineChartData = summary.campaignHistory
    .slice()
    .reverse()
    .map((c, i) => {
      const row: Record<string, string | number> = { index: `C${i + 1}` };
      for (const m of c.metrics) {
        row[m.persona] = parseFloat((m.openRate * 100).toFixed(1));
      }
      return row;
    });

  const allAiSummaries = summary.campaignHistory
    .flatMap((c) => c.metrics.map((m) => m.aiSummary))
    .filter((s): s is string => !!s);

  return (
    <PageWrapper>
      <Header title="Analytics" description="Performance insights across all campaigns" />

      <div className="space-y-8">
        <MetricsGrid
          totalCampaigns={summary.totalCampaigns}
          avgOpenRate={summary.avgOpenRate}
          avgClickRate={summary.avgClickRate}
          bestPerformingPersona={summary.bestPerformingPersona}
        />

        {/* Grouped Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Open & Click Rates by Persona (Last 10 Campaigns)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={barChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="topic" tick={{ fontSize: 10 }} />
                <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Legend />
                <Bar dataKey="STRATEGIST Open" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                <Bar dataKey="BUILDER Open" fill="#7c3aed" radius={[2, 2, 0, 0]} />
                <Bar dataKey="EXPLORER Open" fill="#16a34a" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Line Chart - Open Rate Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Open Rate Trend Over Time by Persona</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={lineChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="index" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="STRATEGIST"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="BUILDER"
                  stroke="#7c3aed"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="EXPLORER"
                  stroke="#16a34a"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* AI Insights */}
        {allAiSummaries.length > 0 && <AIInsightCard summaries={allAiSummaries} />}

        {/* Topic Suggestions */}
        <TopicSuggestions
          suggestions={topicsData?.suggestions ?? []}
          isLoading={topicsLoading}
        />
      </div>
    </PageWrapper>
  );
}
