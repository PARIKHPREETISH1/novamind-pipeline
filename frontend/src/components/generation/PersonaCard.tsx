import { CheckCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PersonaBadge } from "@/components/contacts/PersonaBadge";
import type { Persona } from "@/types";

interface PersonaCardProps {
  id: string;
  persona: Persona;
  subject: string;
  body: string;
  isApproved: boolean;
  onApprove: () => void;
  onSuggestChanges: () => void;
}

export function PersonaCard({
  persona,
  subject,
  body,
  isApproved,
  onApprove,
  onSuggestChanges,
}: PersonaCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <PersonaBadge persona={persona} />
          {isApproved && (
            <span className="flex items-center gap-1 text-xs font-medium text-green-600">
              <CheckCircle className="h-3.5 w-3.5" />
              Approved
            </span>
          )}
        </div>
        <CardTitle className="mt-2 text-base">{subject}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        <p className="flex-1 text-sm leading-relaxed text-gray-600 whitespace-pre-wrap">
          {body}
        </p>
        {!isApproved && (
          <div className="mt-4 flex gap-2">
            <Button
              size="sm"
              onClick={onApprove}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="h-4 w-4" />
              Approve
            </Button>
            <Button size="sm" variant="outline" onClick={onSuggestChanges}>
              <RefreshCw className="h-4 w-4" />
              Suggest Changes
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
