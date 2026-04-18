import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  Megaphone,
  TrendingUp,
  MousePointer,
  UserMinus,
  Trophy,
  ArrowRight,
} from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { Header } from "@/components/layout/Header";
import { CampaignStatusBadge } from "@/components/campaigns/CampaignStatus";
import { TopicSuggestions } from "@/components/analytics/TopicSuggestions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnalyticsSummary, useTopicSuggestions } from "@/api/analytics";
import { useCampaigns } from "@/api/campaigns";

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: summary, isLoading: summaryLoading } = useAnalyticsSummary();
  const { data: recentCampaigns, isLoading: campaignsLoading } = useCampaigns(1, 5);
  const { data: topicsData, isLoading: topicsLoading } = useTopicSuggestions();

  const metrics = [
    {
      label: "Total Campaigns",
      value: summary?.totalCampaigns ?? 0,
      icon: Megaphone,
      color: "text-purple-600 bg-purple-50",
    },
    {
      label: "Avg Open Rate",
      value: summary ? `${(summary.avgOpenRate * 100).toFixed(1)}%` : "–",
      icon: TrendingUp,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Avg Click Rate",
      value: summary ? `${(summary.avgClickRate * 100).toFixed(1)}%` : "–",
      icon: MousePointer,
      color: "text-green-600 bg-green-50",
    },
    {
      label: "Best Persona",
      value: summary?.bestPerformingPersona ?? "–",
      icon: Trophy,
      color: "text-amber-600 bg-amber-50",
    },
  ];

  return (
    <PageWrapper>
      <div className="flex items-center justify-between">
        <Header
          title="Dashboard"
          description="Welcome to NovaMind AI Content Pipeline"
        />
        <Button
          onClick={() => navigate("/generate")}
          className="bg-purple-600 hover:bg-purple-700"
          size="lg"
        >
          <Sparkles className="h-4 w-4" />
          Quick Generate
        </Button>
      </div>

      {/* Metrics Row */}
      <div className="mb-8 grid gap-4 md:grid-cols-4">
        {summaryLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))
          : metrics.map((m) => (
              <Card key={m.label}>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className={`rounded-lg p-2.5 ${m.color}`}>
                    <m.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">{m.label}</p>
                    <p className="text-xl font-bold">{m.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Recent Campaigns */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Campaigns</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/campaigns")}
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {campaignsLoading && (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 rounded-lg" />
                ))}
              </div>
            )}

            {!campaignsLoading &&
              (!recentCampaigns?.campaigns || recentCampaigns.campaigns.length === 0) && (
                <div className="flex flex-col items-center py-8">
                  <Megaphone className="h-10 w-10 text-gray-300" />
                  <p className="mt-2 text-sm text-gray-400">No campaigns yet</p>
                  <Button
                    variant="link"
                    onClick={() => navigate("/generate")}
                    className="mt-1 text-purple-600"
                  >
                    Generate your first one
                  </Button>
                </div>
              )}

            {recentCampaigns?.campaigns && recentCampaigns.campaigns.length > 0 && (
              <div className="space-y-2">
                {recentCampaigns.campaigns.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-gray-50 cursor-pointer"
                    onClick={() => navigate(`/campaigns/${c.id}`)}
                  >
                    <div>
                      <p className="text-sm font-medium">{c.topic}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <CampaignStatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Topic Suggestions */}
        <TopicSuggestions
          suggestions={topicsData?.suggestions ?? []}
          isLoading={topicsLoading}
        />
      </div>
    </PageWrapper>
  );
}
