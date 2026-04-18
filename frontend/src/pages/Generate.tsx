import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Send, Loader2, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { Header } from "@/components/layout/Header";
import { TopicForm } from "@/components/generation/TopicForm";
import { BlogPreview } from "@/components/generation/BlogPreview";
import { NewsletterVariants } from "@/components/generation/NewsletterVariants";
import { RegenerateModal } from "@/components/generation/RegenerateModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGenerateContent, useRegenerateNewsletter } from "@/api/generation";
import { useApproveCampaign, useApproveNewsletter, useSendCampaign } from "@/api/campaigns";
import { usePipelineStore } from "@/store/pipelineStore";
import type { Persona } from "@/types";

export default function Generate() {
  const navigate = useNavigate();
  const { currentGeneration, setCurrentGeneration, updateNewsletterInGeneration } = usePipelineStore();
  const generateMutation = useGenerateContent();
  const approveCampaignMutation = useApproveCampaign();
  const approveNewsletterMutation = useApproveNewsletter();
  const sendCampaignMutation = useSendCampaign();

  const [blogApproved, setBlogApproved] = useState(false);
  const [approvedNewsletters, setApprovedNewsletters] = useState<Set<string>>(new Set());
  const [regenerateTarget, setRegenerateTarget] = useState<{
    id: string;
    persona: Persona;
  } | null>(null);

  const campaignId = currentGeneration?.campaignId ?? "";
  const regenerateMutation = useRegenerateNewsletter(campaignId);

  const handleGenerate = (topic: string, additionalContext?: string) => {
    setBlogApproved(false);
    setApprovedNewsletters(new Set());
    generateMutation.mutate(
      { topic, additionalContext },
      {
        onSuccess: (data) => {
          setCurrentGeneration(data);
          toast.success("Content generated successfully!");
        },
      }
    );
  };

  const handleApproveBlog = () => {
    setBlogApproved(true);
    toast.success("Blog draft approved");
  };

  const handleApproveNewsletter = (newsletterId: string) => {
    if (!campaignId) return;
    approveNewsletterMutation.mutate(
      { campaignId, newsletterId },
      {
        onSuccess: () => {
          setApprovedNewsletters((prev) => new Set(prev).add(newsletterId));
          toast.success("Newsletter variant approved");
        },
      }
    );
  };

  const handleRegenerate = (instructions: string) => {
    if (!regenerateTarget || !campaignId) return;
    regenerateMutation.mutate(
      {
        newsletterId: regenerateTarget.id,
        persona: regenerateTarget.persona,
        revisionInstructions: instructions,
      },
      {
        onSuccess: (data) => {
          updateNewsletterInGeneration(data.newsletterId, {
            subject: data.subject,
            body: data.body,
          });
          setRegenerateTarget(null);
          toast.success("Newsletter regenerated");
        },
      }
    );
  };

  const allNewslettersApproved =
    currentGeneration !== null &&
    currentGeneration.newsletters.length > 0 &&
    currentGeneration.newsletters.every((nl) => approvedNewsletters.has(nl.id));

  const canSend = blogApproved && allNewslettersApproved;

  const handleSendCampaign = () => {
    if (!campaignId) return;

    // First approve the full campaign, then send
    approveCampaignMutation.mutate(campaignId, {
      onSuccess: () => {
        sendCampaignMutation.mutate(campaignId, {
          onSuccess: () => {
            toast.success("Campaign sent successfully!");
            setCurrentGeneration(null);
            navigate("/campaigns");
          },
        });
      },
    });
  };

  return (
    <PageWrapper>
      <Header
        title="Generate Content"
        description="Create AI-powered blog posts and persona-specific newsletters"
      />

      <div className="space-y-8">
        <TopicForm onSubmit={handleGenerate} isLoading={generateMutation.isPending} />

        {generateMutation.isPending && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-10 w-10 animate-spin text-purple-600" />
              <p className="mt-4 text-sm font-medium text-gray-600">
                Generating your blog and newsletters with Groq...
              </p>
              <p className="mt-1 text-xs text-gray-400">
                This usually takes 10-15 seconds
              </p>
            </CardContent>
          </Card>
        )}

        {currentGeneration && (
          <>
            <BlogPreview
              outline={currentGeneration.blogOutline}
              draft={currentGeneration.blogDraft}
              onApprove={handleApproveBlog}
              isApproved={blogApproved}
            />

            <NewsletterVariants
              newsletters={currentGeneration.newsletters}
              approvedIds={approvedNewsletters}
              onApprove={handleApproveNewsletter}
              onSuggestChanges={(id, persona) => setRegenerateTarget({ id, persona })}
            />

            {canSend && (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="flex items-center justify-between py-6">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    <div>
                      <p className="font-semibold text-green-800">Ready to Send</p>
                      <p className="text-sm text-green-600">
                        Blog and all 3 newsletter variants approved
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={handleSendCampaign}
                    disabled={sendCampaignMutation.isPending || approveCampaignMutation.isPending}
                    className="bg-green-600 hover:bg-green-700"
                    size="lg"
                  >
                    {sendCampaignMutation.isPending || approveCampaignMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Send Campaign
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>

      {regenerateTarget && (
        <RegenerateModal
          open={!!regenerateTarget}
          onClose={() => setRegenerateTarget(null)}
          persona={regenerateTarget.persona}
          onSubmit={handleRegenerate}
          isLoading={regenerateMutation.isPending}
        />
      )}
    </PageWrapper>
  );
}
