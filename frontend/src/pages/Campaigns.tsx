import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Megaphone, Sparkles, Search } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { Header } from "@/components/layout/Header";
import { CampaignCard } from "@/components/campaigns/CampaignCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useCampaigns } from "@/api/campaigns";
import type { CampaignStatus } from "@/types";

export default function Campaigns() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<CampaignStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");

  const status = statusFilter === "ALL" ? undefined : statusFilter;
  const { data, isLoading } = useCampaigns(page, 10, status);

  const filteredCampaigns = data?.campaigns.filter(
    (c) => !search || c.topic.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageWrapper>
      <div className="flex items-center justify-between">
        <Header title="Campaigns" description="View and manage your content campaigns" />
        <Button
          onClick={() => navigate("/generate")}
          className="bg-purple-600 hover:bg-purple-700"
        >
          <Sparkles className="h-4 w-4" />
          New Campaign
        </Button>
      </div>

      <div className="mb-6 flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search campaigns by topic..."
            className="pl-9"
          />
        </div>
      </div>

      <Tabs
        value={statusFilter}
        onValueChange={(v) => {
          setStatusFilter(v as CampaignStatus | "ALL");
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="ALL">All</TabsTrigger>
          <TabsTrigger value="DRAFT">Draft</TabsTrigger>
          <TabsTrigger value="APPROVED">Approved</TabsTrigger>
          <TabsTrigger value="SENT">Sent</TabsTrigger>
        </TabsList>

        <TabsContent value={statusFilter} className="mt-6">
          {isLoading && (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full rounded-xl" />
              ))}
            </div>
          )}

          {!isLoading && (!filteredCampaigns || filteredCampaigns.length === 0) && (
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-16">
              <Megaphone className="h-12 w-12 text-gray-300" />
              <p className="mt-3 font-medium text-gray-500">No campaigns yet</p>
              <p className="mt-1 text-sm text-gray-400">Generate your first one to get started</p>
              <Button
                onClick={() => navigate("/generate")}
                className="mt-4 bg-purple-600 hover:bg-purple-700"
              >
                <Sparkles className="h-4 w-4" />
                Generate Content
              </Button>
            </div>
          )}

          {filteredCampaigns && filteredCampaigns.length > 0 && (
            <div className="space-y-4">
              {filteredCampaigns.map((campaign) => (
                <CampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          )}

          {data && data.total > 10 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-gray-500">
                Page {page} of {Math.ceil(data.total / 10)}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page * 10 >= data.total}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </PageWrapper>
  );
}
