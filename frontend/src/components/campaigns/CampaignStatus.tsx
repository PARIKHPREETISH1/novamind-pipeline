import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { CampaignStatus as CampaignStatusType } from "@/types";

const statusConfig: Record<CampaignStatusType, { label: string; className: string }> = {
  DRAFT: {
    label: "Draft",
    className: "bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100",
  },
  SENT: {
    label: "Sent",
    className: "bg-green-100 text-green-800 border-green-200 hover:bg-green-100",
  },
};

export function CampaignStatusBadge({ status }: { status: CampaignStatusType }) {
  const config = statusConfig[status];
  return (
    <Badge variant="outline" className={cn(config.className)}>
      {config.label}
    </Badge>
  );
}
