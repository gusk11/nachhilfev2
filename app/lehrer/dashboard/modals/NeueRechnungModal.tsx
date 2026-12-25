'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { modalVariants, modalContentVariants } from '@/app/lib/motionVariants';
import { Icon } from '@/app/components/Icons';
import type { Invoice, Student } from '../types';
import type { useRechnungen } from '../useRechnungen';

// Dialog „Neue Rechnung“ (Nummer, Schüler, Datum, Stunden, Betrag, optional PDF)
export function useNeueRechnung({ handleInvoiceFileUpload, refreshInvoices }: ReturnType<typeof useRechnungen>) {
  const [newInvoiceModal, setNewInvoiceModal] = useState<boolean>(false);
  const [newInvNumber, setNewInvNumber] = useState('');
  const [newInvStudentId, setNewInvStudentId] = useState<number | ''>('');
  const [newInvDate, setNewInvDate] = useState('');
  const [newInvHoursPreset, setNewInvHoursPreset] = useState<'1' | '1.5' | '2' | 'custom'>('1');
  const [newInvHoursCustom, setNewInvHoursCustom] = useState('1');
  const [newInvAmountEuro, setNewInvAmountEuro] = useState('');
  const [newInvFile, setNewInvFile] = useState<File | null>(null);
  const [newInvSaving, setNewInvSaving] = useState(false);

  const openNewInvoiceModal = async () => {
    setNewInvNumber('');
    setNewInvStudentId('');
    setNewInvDate(new Date().toISOString().slice(0, 10));
    setNewInvHoursPreset('1');
    setNewInvHoursCustom('1');
    setNewInvAmountEuro('');
    setNewInvFile(null);
    setNewInvoiceModal(true);
    try {
      const res = await fetch('/api/invoices/next-number', { credentials: 'include' });
      if (res.ok) {
        const { next } = await res.json();
        setNewInvNumber(String(next));
      }
    } catch {}
  };

  const currentNewInvoiceHours = (): number => {
    if (newInvHoursPreset === 'custom') {
      const n = Number(newInvHoursCustom.replace(',', '.'));
      return Number.isFinite(n) && n > 0 ? n : 0;
    }
    return Number(newInvHoursPreset);
  };

  const submitNewInvoice = async () => {
    if (newInvStudentId === '' || !newInvDate) {
      alert('Bitte Schüler und Datum angeben');
      return;
    }
    const hours = currentNewInvoiceHours();
    if (hours <= 0) { alert('Stundenzahl ungültig'); return; }
    const euroNum = Number(newInvAmountEuro.replace(',', '.'));
    if (!Number.isFinite(euroNum) || euroNum < 0) { alert('Betrag ungültig'); return; }
    const amountCents = Math.round(euroNum * 100);

    setNewInvSaving(true);
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: Number(newInvStudentId),
          lesson_date: newInvDate,
          hours,
          amount_cents: amountCents,
          invoice_number: newInvNumber.trim() || null,
        }),
      });
      if (!res.ok) throw new Error('create failed');
      const created: Invoice = await res.json();
      if (newInvFile) {
        await handleInvoiceFileUpload(created.id, newInvFile);
      }
      await refreshInvoices();
      setNewInvoiceModal(false);
    } catch {
      alert('Rechnung konnte nicht erstellt werden');
    } finally {
      setNewInvSaving(false);
    }
  };

  return {
    newInvoiceModal, setNewInvoiceModal, newInvNumber, setNewInvNumber, newInvStudentId, setNewInvStudentId,
    newInvDate, setNewInvDate, newInvHoursPreset, setNewInvHoursPreset, newInvHoursCustom,
    setNewInvHoursCustom, newInvAmountEuro, setNewInvAmountEuro, newInvFile, setNewInvFile, newInvSaving,
    openNewInvoiceModal, submitNewInvoice,
  };
}

export function NeueRechnungModal({ ctl, students }: { ctl: ReturnType<typeof useNeueRechnung>; students: Student[] }) {
  const {
    newInvoiceModal, setNewInvoiceModal, newInvNumber, setNewInvNumber, newInvStudentId, setNewInvStudentId,
    newInvDate, setNewInvDate, newInvHoursPreset, setNewInvHoursPreset, newInvHoursCustom,
    setNewInvHoursCustom, newInvAmountEuro, setNewInvAmountEuro, newInvFile, setNewInvFile, newInvSaving,
    submitNewInvoice,
  } = ctl;

  return (
    <AnimatePresence>
      {newInvoiceModal && (
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          onClick={() => !newInvSaving && setNewInvoiceModal(false)}
        >
          <motion.div
            variants={modalContentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="bg-white rounded-xl shadow-2xl w-full max-w-md md:max-w-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl font-bold text-[#032e65]"><Icon name="receipt" size={22} className="align-[-4px] mr-2" />Neue Rechnung</h2>
                <button onClick={() => !newInvSaving && setNewInvoiceModal(false)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Rechnungsnummer</label>
                  <input
                    type="text"
                    value={newInvNumber}
                    onChange={(e) => setNewInvNumber(e.target.value)}
                    placeholder="z. B. 76"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#032e65]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Schüler</label>
                  <select
                    value={newInvStudentId === '' ? '' : String(newInvStudentId)}
                    onChange={(e) => {
                      const v = e.target.value;
                      setNewInvStudentId(v === '' ? '' : Number(v));
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#032e65]"
                  >
                    <option value="">— auswählen —</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Datum</label>
                  <input
                    type="date"
                    value={newInvDate}
                    onChange={(e) => setNewInvDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#032e65]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Stunden</label>
                  <div className="flex gap-2 flex-wrap">
                    {(['1', '1.5', '2', 'custom'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setNewInvHoursPreset(p)}
                        className={`px-3 py-1.5 rounded-lg border text-sm transition ${
                          newInvHoursPreset === p
                            ? 'bg-[#032e65] text-white border-[#032e65]'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-[#032e65]'
                        }`}
                      >
                        {p === 'custom' ? 'anders…' : `${p.replace('.', ',')} h`}
                      </button>
                    ))}
                  </div>
                  {newInvHoursPreset === 'custom' && (
                    <input
                      type="text"
                      inputMode="decimal"
                      value={newInvHoursCustom}
                      onChange={(e) => setNewInvHoursCustom(e.target.value)}
                      placeholder="z. B. 1,25"
                      className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#032e65]"
                    />
                  )}
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Betrag (€)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={newInvAmountEuro}
                    onChange={(e) => setNewInvAmountEuro(e.target.value)}
                    placeholder="z. B. 25,00"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#032e65]"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Vorschlag aus Stundensatz × Stunden, überschreibbar.
                  </p>
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">PDF (optional)</label>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setNewInvFile(e.target.files?.[0] || null)}
                    className="w-full text-sm"
                  />
                  {newInvFile && <p className="text-xs text-gray-500 mt-1"><Icon name="clip" size={16} className="align-[-3px] mr-1" />{newInvFile.name}</p>}
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setNewInvoiceModal(false)}
                    disabled={newInvSaving}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    Abbrechen
                  </button>
                  <button
                    onClick={submitNewInvoice}
                    disabled={newInvSaving}
                    className="flex-1 bg-[#032e65] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#021d40] disabled:opacity-50 transition"
                  >
                    {newInvSaving ? 'Speichert…' : 'Anlegen'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
