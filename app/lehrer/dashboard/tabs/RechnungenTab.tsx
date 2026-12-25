'use client';

import { motion } from 'framer-motion';
import { Icon } from '@/app/components/Icons';
import type { Invoice } from '../types';
import type { useRechnungen } from '../useRechnungen';

// Tab „Rechnungen“: Liste mit Nummer, PDF und Status-Chips
export function RechnungenTab({ invoices, aktionen, openNewInvoiceModal }: {
  invoices: Invoice[];
  aktionen: ReturnType<typeof useRechnungen>;
  openNewInvoiceModal: () => void;
}) {
  const { patchInvoice, handleInvoiceDelete, handleInvoiceFileUpload, handleInvoiceFileDelete } = aktionen;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{ overflow: 'hidden', background: 'var(--okto-panel)' }}
      className="rounded-2xl shadow-2xl p-6"
    >
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div>
          <h2 className="text-xl text-[var(--ink)]">Rechnungen</h2>
        </div>
        <button
          onClick={openNewInvoiceModal}
          className="bg-white text-[#032e65] px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
        >
          + Rechnung
        </button>
      </div>

      {invoices.length === 0 ? (
        <p className="text-center text-white/60 py-6 rounded-xl bg-white/5 border border-white/10">
          Keine Rechnungen
        </p>
      ) : (
        <div className="space-y-2">
          {invoices.map((inv) => {
            const dateObj = new Date(inv.lesson_date + 'T00:00:00');
            const dateLabel = isNaN(dateObj.valueOf())
              ? inv.lesson_date
              : dateObj.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
            const allDone = inv.status_created && inv.status_sent && inv.status_paid;
            const hoursNum = Number(inv.hours);
            const hoursLabel = Number.isFinite(hoursNum)
              ? (hoursNum % 1 === 0 ? String(hoursNum) : hoursNum.toFixed(2).replace('.', ',').replace(/,?0+$/, ''))
              : String(inv.hours);
            const amountEuro = (inv.amount_cents / 100).toFixed(2).replace('.', ',');
            return (
              <div
                key={inv.id}
                className={`rounded-xl p-4 border-2 transition-colors ${
                  allDone
                    ? 'bg-green-500/25 border-green-400/60'
                    : 'bg-white/10 border-white/25'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                  {/* Linke Spalte: Nummer + Löschen */}
                  <div className="flex items-center gap-2 lg:w-40 lg:flex-shrink-0">
                    <input
                      type="text"
                      defaultValue={inv.invoice_number || ''}
                      onBlur={(e) => {
                        const val = e.target.value.trim();
                        if ((val || null) !== (inv.invoice_number || null)) {
                          patchInvoice(inv.id, { invoice_number: val || null });
                        }
                      }}
                      placeholder="Nr."
                      className="w-24 px-2 py-1.5 rounded-lg text-sm bg-white/20 border border-white/40 text-white placeholder-white/50 focus:outline-none focus:border-white/80"
                    />
                    <button
                      onClick={() => handleInvoiceDelete(inv.id)}
                      className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-white/20 hover:bg-red-500/70 text-white transition"
                      title="Rechnung löschen"
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>

                  {/* Mitte: Schüler + Datum + Stunden + Betrag */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white">{inv.student_name}</p>
                    <p className="text-sm text-white/80">
                      {dateLabel} · {hoursLabel} h · {amountEuro} €
                    </p>
                  </div>

                  {/* PDF */}
                  <div className="flex items-center gap-2">
                    {inv.file_key ? (
                      <>
                        <a
                          href={inv.file_key}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition"
                          title={inv.file_name || 'PDF öffnen'}
                        >
                          <Icon name="clip" size={16} className="align-[-3px] mr-1" />PDF
                        </a>
                        <button
                          onClick={() => handleInvoiceFileDelete(inv.id)}
                          className="w-7 h-7 flex items-center justify-center rounded bg-white/15 hover:bg-red-500/60 text-white text-xs transition"
                          title="PDF entfernen"
                        >
                          ×
                        </button>
                      </>
                    ) : (
                      <label className="text-sm px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer transition">
                        <Icon name="clip" size={16} className="align-[-3px] mr-1" />PDF hochladen
                        <input
                          type="file"
                          accept=".pdf"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleInvoiceFileUpload(inv.id, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )}
                  </div>

                  {/* Status-Chips */}
                  <div className="flex gap-2 flex-wrap items-center">
                    {([
                      { field: 'status_created' as const, label: 'Erstellt' },
                      { field: 'status_sent' as const, label: 'Geschickt' },
                      { field: 'status_paid' as const, label: 'Bezahlt' },
                    ]).map(({ field, label }) => {
                      const checked = inv[field];
                      return (
                        <button
                          key={field}
                          onClick={() => patchInvoice(inv.id, { [field]: !checked })}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition ${
                            checked
                              ? 'bg-green-500 border-green-400 text-white'
                              : 'bg-white/15 border-white/30 text-white/80 hover:bg-white/25'
                          }`}
                        >
                          <span className={`w-4 h-4 rounded border flex items-center justify-center text-xs flex-shrink-0 ${
                            checked ? 'bg-white border-white text-green-700' : 'border-white/50'
                          }`}>
                            {checked ? '✓' : ''}
                          </span>
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
