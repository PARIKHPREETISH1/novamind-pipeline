import { PersonaBadge } from "./PersonaBadge";
import { CheckCircle, XCircle } from "lucide-react";
import type { Contact } from "@/types";

interface ContactTableProps {
  contacts: Contact[];
}

export function ContactTable({ contacts }: ContactTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-white">
      <table className="w-full text-sm">
        <thead className="border-b bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-gray-600">Name</th>
            <th className="px-4 py-3 text-left font-medium text-gray-600">Email</th>
            <th className="px-4 py-3 text-left font-medium text-gray-600">Persona</th>
            <th className="px-4 py-3 text-left font-medium text-gray-600">HubSpot Sync</th>
            <th className="px-4 py-3 text-left font-medium text-gray-600">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {contacts.map((contact) => (
            <tr key={contact.id} className="transition-colors hover:bg-gray-50">
              <td className="px-4 py-3 font-medium">
                {contact.firstName} {contact.lastName}
              </td>
              <td className="px-4 py-3 text-gray-600">{contact.email}</td>
              <td className="px-4 py-3">
                <PersonaBadge persona={contact.persona} />
              </td>
              <td className="px-4 py-3">
                {contact.hubspotContactId ? (
                  <span className="flex items-center gap-1 text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    Synced
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-gray-400">
                    <XCircle className="h-4 w-4" />
                    Not synced
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-gray-500">
                {new Date(contact.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
