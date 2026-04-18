import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TopicFormProps {
  onSubmit: (topic: string, additionalContext?: string) => void;
  isLoading: boolean;
}

export function TopicForm({ onSubmit, isLoading }: TopicFormProps) {
  const [topic, setTopic] = useState("");
  const [context, setContext] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.length < 5) return;
    onSubmit(topic, context || undefined);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-purple-600" />
          Generate Content
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Blog Topic *
            </label>
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. How AI is Transforming Creative Agency Workflows"
              disabled={isLoading}
              minLength={5}
              required
            />
            <p className="mt-1 text-xs text-gray-400">
              Minimum 5 characters. Be specific for better results.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Additional Context (optional)
            </label>
            <Textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Add context to guide the AI, e.g. 'Focus on small agencies under 10 people. Include pricing data.'"
              rows={3}
              disabled={isLoading}
            />
          </div>

          <Button type="submit" disabled={isLoading || topic.length < 5} className="w-full bg-purple-600 hover:bg-purple-700">
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Thinking with Groq llama3-70b...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Blog + Newsletters
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
