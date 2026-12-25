'use client';

import type { Dispatch, SetStateAction } from 'react';
import type { Invoice } from './types';

// Aktionen auf der Rechnungsliste. Die Liste selbst lädt page.tsx (fetchData).
export function useRechnungen(invoices: Invoice[], setInvoices: Dispatch<SetStateAction<Invoice[]>>) {
  const refreshInvoices = async () => {
    const res = await fetch('/api/invoices', { credentials: 'include' });
    if (!res.ok) return;
    const rows: Invoice[] = await res.json();
    setInvoices(
      rows.map((r) => ({
        ...r,
        lesson_date: typeof r.lesson_date === 'string' ? r.lesson_date.slice(0, 10) : String(r.lesson_date).slice(0, 10),
      }))
    );
  };

  const patchInvoice = async (id: number, patch: Record<string, unknown>) => {
    const prev = invoices;
    setInvoices((inv) =>
      inv.map((r) =>
        r.id === id
          ? ({
              ...r,
              ...Object.fromEntries(
                Object.entries(patch).map(([k, v]) => {
                  // map snake_case patch to Invoice keys
                  if (k === 'invoice_number') return ['invoice_number', v as string | null];
                  if (k === 'lesson_date') return ['lesson_date', String(v).slice(0, 10)];
                  if (k === 'hours') return ['hours', Number(v)];
                  if (k === 'amount_cents') return ['amount_cents', Number(v)];
                  if (k === 'status_created') return ['status_created', !!v];
                  if (k === 'status_sent') return ['status_sent', !!v];
                  if (k === 'status_paid') return ['status_paid', !!v];
                  return [k, v];
                })
              ),
            } as Invoice)
          : r
      )
    );
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error('patch failed');
    } catch {
      setInvoices(prev);
    }
  };

  const handleInvoiceDelete = async (id: number) => {
    if (!confirm('Rechnung wirklich löschen?')) return;
    const prev = invoices;
    setInvoices((inv) => inv.filter((r) => r.id !== id));
    try {
      const res = await fetch(`/api/invoices/${id}`, { method: 'DELETE', credentials: 'include' });
      if (!res.ok) throw new Error('delete failed');
    } catch {
      setInvoices(prev);
      alert('Löschen fehlgeschlagen');
    }
  };

  const handleInvoiceFileUpload = async (id: number, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`/api/invoices/${id}/file`, {
      method: 'POST', credentials: 'include', body: fd,
    });
    if (res.ok) {
      const updated: Invoice = await res.json();
      setInvoices((inv) => inv.map((r) => (r.id === id ? { ...r, file_key: updated.file_key, file_name: updated.file_name } : r)));
    } else {
      alert('PDF-Upload fehlgeschlagen');
    }
  };

  const handleInvoiceFileDelete = async (id: number) => {
    if (!confirm('PDF entfernen?')) return;
    const res = await fetch(`/api/invoices/${id}/file`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) {
      setInvoices((inv) => inv.map((r) => (r.id === id ? { ...r, file_key: null, file_name: null } : r)));
    }
  };

  return {
    refreshInvoices, patchInvoice, handleInvoiceDelete, handleInvoiceFileUpload, handleInvoiceFileDelete,
  };
}
