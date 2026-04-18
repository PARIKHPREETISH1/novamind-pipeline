import ReactMarkdown from "react-markdown";
import { FileText, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface BlogPreviewProps {
  outline: string;
  draft: string;
  onApprove: () => void;
  isApproved: boolean;
}

export function BlogPreview({ outline, draft, onApprove, isApproved }: BlogPreviewProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5 text-purple-600" />
            Blog Outline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <ReactMarkdown>{outline}</ReactMarkdown>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5 text-purple-600" />
            Blog Draft
          </CardTitle>
          {!isApproved && (
            <Button onClick={onApprove} size="sm" className="bg-green-600 hover:bg-green-700">
              <CheckCircle className="h-4 w-4" />
              Looks Good
            </Button>
          )}
          {isApproved && (
            <span className="flex items-center gap-1 text-sm font-medium text-green-600">
              <CheckCircle className="h-4 w-4" />
              Approved
            </span>
          )}
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <ReactMarkdown>{draft}</ReactMarkdown>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
