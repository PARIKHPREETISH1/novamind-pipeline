import { useParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, FileText, BarChart3, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { Header } from "@/components/layout/Header";
import { CampaignStatusBadge } from "@/components/campaigns/CampaignStatus";
import { SendButton } from "@/components/campaigns/SendButton";
import { PersonaBadge } from "@/components/contacts/PersonaBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCampaign, useApproveCampaign, useSendCampaign } from "@/api/campaigns";
import { useCampaignAnalytics } from "@/api/analytics";
import { PerformanceChart } from "@/components/analytics/PerformanceChart";
import { AIInsightCard } from "@/components/analytics/AIInsightCard";

export default function CampaignDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: campaign, isLoading } = useCampaign(id ?? "");
  const approveMutation = useApproveCampaign();
  const sendMutation = useSendCampaign();

  const isSent = campaign?.status === "SENT";
  const { data: analytics, isLoading: analyticsLoading, refetch: refetchAnalytics } =
    useCampaignAnalytics(id ?? "", isSent);

  if (isLoading) {
    return (
      <PageWrapper>
        <Skeleton className="mb-4 h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </PageWrapper>
    );
  }

  if (!campaign) {
    return (
      <PageWrapper>
        <div className="text-center py-16">
          <p className="text-gray-500">Campaign not found</p>
        </div>
      </PageWrapper>
    );
  }

  const handleApprove = () => {
    approveMutation.mutate(campaign.id, {
      onSuccess: () => toast.success("Campaign approved"),
    });
  };

  const handleSend = () => {
    sendMutation.mutate(campaign.id, {
      onSuccess: () => toast.success("Campaign sent!"),
    });
  };

  return (
    <PageWrapper>
      <Button variant="ghost" size="sm" onClick={() => navigate("/campaigns")} className="mb-4">
        <ArrowLeft className="h-4 w-4" />
        Back to Campaigns
      </Button>

      <div className="mb-8 flex items-start justify-between">
        <div>
          <Header title={campaign.topic} />
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <CampaignStatusBadge status={campaign.status} />
            <span>Created {new Date(campaign.createdAt).toLocaleDateString()}</span>
            {campaign.sentAt && (
              <span>Sent {new Date(campaign.sentAt).toLocaleDateString()}</span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {campaign.status === "DRAFT" && (
            <Button onClick={handleApprove} disabled={approveMutation.isPending}>
              Approve All
            </Button>
          )}
          {campaign.status === "APPROVED" && (
            <SendButton onSend={handleSend} isLoading={sendMutation.isPending} />
          )}
        </div>
      </div>

      <div className="space-y-8">
        {/* Blog Draft */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-600" />
              Blog Draft
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <ReactMarkdown>{campaign.blogDraft}</ReactMarkdown>
            </div>
          </CardContent>
        </Card>

        {/* Newsletter Variants */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Newsletter Variants</h3>
          <div className="grid gap-4 md:grid-cols-3">
            {campaign.newsletters.map((nl) => (
              <Card key={nl.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <PersonaBadge persona={nl.persona} />
                    <CampaignStatusBadge status={nl.status} />
                  </div>
                  <CardTitle className="mt-2 text-base">{nl.subject}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{nl.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Metrics (only for sent campaigns) */}
        {isSent && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-purple-600" />
                Performance Metrics
              </h3>
              {!analytics && !analyticsLoading && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetchAnalytics()}
                >
                  Fetch Metrics
                </Button>
              )}
            </div>

            {analyticsLoading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
                <span className="ml-2 text-sm text-gray-500">Loading metrics...</span>
              </div>
            )}

            {analytics && (
              <div className="space-y-6">
                <PerformanceChart data={analytics.newsletters} />
                {analytics.newsletters[0]?.aiSummary && (
                  <AIInsightCard summaries={[analytics.newsletters[0].aiSummary]} />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
