import { useState } from "react";
import { Users, RefreshCw, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { Header } from "@/components/layout/Header";
import { ContactTable } from "@/components/contacts/ContactTable";
import { PersonaBadge } from "@/components/contacts/PersonaBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useContacts, useSyncContacts } from "@/api/contacts";
import type { Persona } from "@/types";

export default function Contacts() {
  const { data, isLoading } = useContacts();
  const syncMutation = useSyncContacts();
  const [personaFilter, setPersonaFilter] = useState<Persona | "ALL">("ALL");

  const handleSync = () => {
    syncMutation.mutate(undefined, {
      onSuccess: (result) => {
        toast.success(`Synced ${result.synced} contacts to HubSpot`);
        if (result.failed > 0) {
          toast.error(`${result.failed} contacts failed to sync`);
        }
      },
    });
  };

  const filteredContacts =
    data?.contacts.filter((c) => personaFilter === "ALL" || c.persona === personaFilter) ?? [];

  if (isLoading) {
    return (
      <PageWrapper>
        <Header title="Contacts" description="Manage your contact list and HubSpot sync" />
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="flex items-center justify-between">
        <Header
          title="Contacts"
          description="Manage your contact list and HubSpot sync"
        />
        <Button
          onClick={handleSync}
          disabled={syncMutation.isPending}
          className="bg-purple-600 hover:bg-purple-700"
        >
          {syncMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Syncing...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              Sync to HubSpot
            </>
          )}
        </Button>
      </div>

      {/* Summary cards */}
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-gray-100 p-2.5">
              <Users className="h-5 w-5 text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Contacts</p>
              <p className="text-xl font-bold">{data?.total ?? 0}</p>
            </div>
          </CardContent>
        </Card>
        {(["STRATEGIST", "BUILDER", "EXPLORER"] as Persona[]).map((persona) => (
          <Card key={persona}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <PersonaBadge persona={persona} />
                <p className="mt-2 text-xl font-bold">
                  {data?.byPersona[persona] ?? 0}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter */}
      <div className="mb-4 flex gap-2">
        {(["ALL", "STRATEGIST", "BUILDER", "EXPLORER"] as const).map((val) => (
          <Button
            key={val}
            variant={personaFilter === val ? "default" : "outline"}
            size="sm"
            onClick={() => setPersonaFilter(val)}
            className={personaFilter === val ? "bg-purple-600 hover:bg-purple-700" : ""}
          >
            {val === "ALL" ? "All" : val.charAt(0) + val.slice(1).toLowerCase()}
          </Button>
        ))}
      </div>

      {filteredContacts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-16">
          <Users className="h-12 w-12 text-gray-300" />
          <p className="mt-3 font-medium text-gray-500">No contacts found</p>
        </div>
      ) : (
        <ContactTable contacts={filteredContacts} />
      )}
    </PageWrapper>
  );
}
