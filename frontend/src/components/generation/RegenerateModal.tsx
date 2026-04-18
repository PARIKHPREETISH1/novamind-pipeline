import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Persona } from "@/types";

interface RegenerateModalProps {
  open: boolean;
  onClose: () => void;
  persona: Persona;
  onSubmit: (instructions: string) => void;
  isLoading: boolean;
}

export function RegenerateModal({
  open,
  onClose,
  persona,
  onSubmit,
  isLoading,
}: RegenerateModalProps) {
  const [instructions, setInstructions] = useState("");

  const handleSubmit = () => {
    if (!instructions.trim()) return;
    onSubmit(instructions);
    setInstructions("");
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Revise {persona} Newsletter</DialogTitle>
          <DialogDescription>
            Tell the AI what changes you'd like for this newsletter variant.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder="e.g. Make it shorter and add a stronger CTA. Use a more casual tone."
          rows={4}
          disabled={isLoading}
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading || !instructions.trim()}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Regenerating...
              </>
            ) : (
              "Regenerate"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
