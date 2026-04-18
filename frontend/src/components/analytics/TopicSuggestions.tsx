import { Lightbulb, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TopicSuggestion } from "@/types";

interface TopicSuggestionsProps {
  suggestions: TopicSuggestion[];
  isLoading: boolean;
}

export function TopicSuggestions({ suggestions, isLoading }: TopicSuggestionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Lightbulb className="h-5 w-5 text-amber-500" />
          AI Topic Suggestions
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
            <span className="ml-2 text-sm text-gray-500">Generating suggestions...</span>
          </div>
        )}

        {!isLoading && suggestions.length === 0 && (
          <p className="py-4 text-center text-sm text-gray-400">
            Send a few campaigns first to get AI-powered topic suggestions.
          </p>
        )}

        {!isLoading && suggestions.length > 0 && (
          <div className="space-y-3">
            {suggestions.map((s, i) => (
              <div
                key={i}
                className="rounded-lg border bg-white p-4 transition-shadow hover:shadow-sm"
              >
                <p className="font-medium text-gray-900">{s.suggestedTopic}</p>
                <p className="mt-1 text-sm text-gray-500">{s.rationale}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
