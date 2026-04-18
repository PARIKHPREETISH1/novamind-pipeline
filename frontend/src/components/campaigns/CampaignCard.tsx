import { useNavigate } from "react-router-dom";
import { Calendar, Mail, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CampaignStatusBadge } from "./CampaignStatus";
import type { Campaign } from "@/types";

interface CampaignCardProps {
  campaign: Campaign;
}

export function CampaignCard({ campaign }: CampaignCardProps) {
  const navigate = useNavigate();

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-start justify-between pb-3">
        <div className="space-y-1">
          <CardTitle className="text-base">{campaign.topic}</CardTitle>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(campaign.createdAt).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <Mail className="h-3.5 w-3.5" />
              {campaign.newsletters?.length ?? 0} variants
            </span>
          </div>
        </div>
        <CampaignStatusBadge status={campaign.status} />
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        {campaign.sentAt && (
          <span className="text-xs text-gray-400">
            Sent {new Date(campaign.sentAt).toLocaleDateString()}
          </span>
        )}
        {!campaign.sentAt && <span />}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/campaigns/${campaign.id}`)}
        >
          View Details
          <ArrowRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}
