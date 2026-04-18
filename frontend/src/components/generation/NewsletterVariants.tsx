import { PersonaCard } from "./PersonaCard";
import type { Persona } from "@/types";

interface NewsletterVariant {
  id: string;
  persona: Persona;
  subject: string;
  body: string;
}

interface NewsletterVariantsProps {
  newsletters: NewsletterVariant[];
  approvedIds: Set<string>;
  onApprove: (id: string) => void;
  onSuggestChanges: (id: string, persona: Persona) => void;
}

export function NewsletterVariants({
  newsletters,
  approvedIds,
  onApprove,
  onSuggestChanges,
}: NewsletterVariantsProps) {
  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold text-gray-900">Newsletter Variants</h3>
      <div className="grid gap-4 md:grid-cols-3">
        {newsletters.map((nl) => (
          <PersonaCard
            key={nl.id}
            id={nl.id}
            persona={nl.persona}
            subject={nl.subject}
            body={nl.body}
            isApproved={approvedIds.has(nl.id)}
            onApprove={() => onApprove(nl.id)}
            onSuggestChanges={() => onSuggestChanges(nl.id, nl.persona)}
          />
        ))}
      </div>
    </div>
  );
}
