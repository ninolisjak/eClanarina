"use client";

import { useState, useTransition } from "react";
import Modal from "@/components/Modal";
import { approveLead, rejectLead, updateLeadNotes } from "@/app/actions/superadmin";
import type { Lead } from "@/app/actions/superadmin";
import LeadStatusBadge from "@/components/LeadStatusBadge";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("sl-SI", {
    day: "2-digit", month: "2-digit", year: "numeric",
  });
}

export default function LeadiClientShell({ leads }: { leads: Lead[] }) {
  const [notesLead, setNotesLead] = useState<Lead | null>(null);
  const [notesText, setNotesText] = useState("");
  const [isPending, startTransition] = useTransition();
  const [actionError, setActionError] = useState<string | null>(null);

  function openNotes(lead: Lead) {
    setNotesLead(lead);
    setNotesText(lead.notes ?? "");
    setActionError(null);
  }

  function handleApprove(leadId: string) {
    setActionError(null);
    startTransition(async () => {
      try {
        await approveLead(leadId);
      } catch (e: unknown) {
        setActionError(e instanceof Error ? e.message : "Napaka pri odobritvi.");
      }
    });
  }

  function handleReject(leadId: string) {
    setActionError(null);
    startTransition(async () => {
      try {
        await rejectLead(leadId);
      } catch (e: unknown) {
        setActionError(e instanceof Error ? e.message : "Napaka pri zavrnitvi.");
      }
    });
  }

  function handleSaveNotes() {
    if (!notesLead) return;
    startTransition(async () => {
      await updateLeadNotes(notesLead.id, notesText);
      setNotesLead(null);
    });
  }

  return (
    <>
      {actionError && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-900/20 dark:border-rose-700/40 dark:text-rose-300 text-sm">
          {actionError}
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-navy-50 dark:bg-dc-700">
              <tr>
                <th className="table-th">Ime</th>
                <th className="table-th">Klub</th>
                <th className="table-th">Email</th>
                <th className="table-th">Telefon</th>
                <th className="table-th">Status</th>
                <th className="table-th">Datum</th>
                <th className="table-th">Opombe</th>
                <th className="table-th">Akcije</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="table-td text-center text-slate-400 py-12">
                    Ni leadov za prikaz.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-navy-50 dark:hover:bg-dc-400/40 transition">
                    <td className="table-td font-medium">
                      {lead.ime} {lead.priimek}
                    </td>
                    <td className="table-td">{lead.ime_kluba}</td>
                    <td className="table-td text-sm">
                      <a href={`mailto:${lead.email}`} className="text-brand-600 hover:underline dark:text-dg-400">
                        {lead.email}
                      </a>
                    </td>
                    <td className="table-td text-sm text-slate-500">{lead.telefon ?? "—"}</td>
                    <td className="table-td">
                      <LeadStatusBadge status={lead.status} />
                    </td>
                    <td className="table-td text-sm text-slate-500 whitespace-nowrap">
                      {formatDate(lead.created_at)}
                    </td>
                    <td className="table-td">
                      <button
                        onClick={() => openNotes(lead)}
                        className="text-xs text-brand-600 hover:underline dark:text-dg-400 max-w-[120px] truncate block text-left"
                      >
                        {lead.notes ? lead.notes : <span className="text-slate-400 italic">Dodaj</span>}
                      </button>
                    </td>
                    <td className="table-td">
                      {lead.status === "pending" && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleApprove(lead.id)}
                            disabled={isPending}
                            className="btn-primary py-1.5 px-3 text-sm"
                          >
                            Odobri
                          </button>
                          <button
                            onClick={() => handleReject(lead.id)}
                            disabled={isPending}
                            className="btn-secondary py-1.5 px-3 text-sm"
                          >
                            Zavrni
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes Modal */}
      <Modal
        open={!!notesLead}
        onClose={() => setNotesLead(null)}
        title={`Opombe — ${notesLead?.ime_kluba ?? ""}`}
      >
        <div className="space-y-4">
          <textarea
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            rows={5}
            placeholder="Interne opombe o tej prijavi..."
            className="input w-full resize-none"
          />
          <div className="flex justify-end gap-3">
            <button onClick={() => setNotesLead(null)} className="btn-secondary">Prekliči</button>
            <button onClick={handleSaveNotes} disabled={isPending} className="btn-primary">Shrani</button>
          </div>
        </div>
      </Modal>
    </>
  );
}
