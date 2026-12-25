'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { modalVariants, modalContentVariants } from '@/app/lib/motionVariants';
import { Loading } from '@/app/components/Logo';
import { Icon } from '@/app/components/Icons';
import type { Student, StudentFile } from '../types';

// Dialog „Dateien für …“ (PDFs eines Schülers hochladen, ansehen, löschen)
export function useDateien() {
  const [filesModal, setFilesModal] = useState<{ id: number; name: string } | null>(null);
  const [studentFiles, setStudentFiles] = useState<StudentFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfUploading, setPdfUploading] = useState(false);

  const openFilesModal = async (student: Student) => {
    setFilesModal({ id: student.id, name: student.name });
    setPdfFile(null);
    setFilesLoading(true);
    try {
      const res = await fetch(`/api/students/${student.id}/files`, { credentials: 'include' });
      if (res.ok) setStudentFiles(await res.json());
    } catch (err) {
      console.error('Files fetch error:', err);
    } finally {
      setFilesLoading(false);
    }
  };

  const handlePdfUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile || !filesModal) return;
    setPdfUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', pdfFile);
      const res = await fetch(`/api/students/${filesModal.id}/files`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      if (res.ok) {
        setPdfFile(null);
        const updated = await fetch(`/api/students/${filesModal.id}/files`, { credentials: 'include' });
        if (updated.ok) setStudentFiles(await updated.json());
      } else {
        const data = await res.json();
        alert('Fehler: ' + (data.error || res.status));
      }
    } catch {
      alert('Netzwerkfehler');
    } finally {
      setPdfUploading(false);
    }
  };

  const handleDeleteFile = async (fileId: number) => {
    if (!filesModal) return;
    if (!confirm('Datei wirklich löschen?')) return;
    try {
      const res = await fetch(`/api/students/${filesModal.id}/files/${fileId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setStudentFiles((prev) => prev.filter((f) => f.id !== fileId));
      } else {
        alert('Fehler beim Löschen');
      }
    } catch {
      alert('Netzwerkfehler');
    }
  };

  return {
    filesModal, setFilesModal, studentFiles, filesLoading, pdfFile, setPdfFile, pdfUploading, openFilesModal,
    handlePdfUpload, handleDeleteFile,
  };
}

export function DateienModal({ ctl }: { ctl: ReturnType<typeof useDateien> }) {
  const {
    filesModal, setFilesModal, studentFiles, filesLoading, pdfFile, setPdfFile, pdfUploading, handlePdfUpload,
    handleDeleteFile,
  } = ctl;

  return (
    <AnimatePresence>
      {filesModal && (
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          onClick={() => setFilesModal(null)}
        >
          <motion.div
            variants={modalContentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="bg-white rounded-xl shadow-2xl w-full max-w-lg md:max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
          <div className="p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-bold text-[#032e65]">
                <Icon name="clip" size={16} className="align-[-3px] mr-1" />Dateien für {filesModal.name}
              </h2>
              <button onClick={() => setFilesModal(null)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
            </div>

            {/* Upload-Formular */}
            <form onSubmit={handlePdfUpload} className="flex gap-2 mb-6">
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                className="flex-1 text-sm px-3 py-2 border border-gray-300 rounded-lg"
                required
              />
              <button
                type="submit"
                disabled={pdfUploading || !pdfFile}
                className="bg-[#032e65] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#021d40] disabled:opacity-50 whitespace-nowrap"
              >
                {pdfUploading ? '...' : 'PDF hochladen'}
              </button>
            </form>

            {/* Dateiliste */}
            {filesLoading ? (
              <Loading size={44} />
            ) : studentFiles.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">Noch keine Dateien hinterlegt</p>
            ) : (
              <div className="space-y-2">
                {studentFiles.map((f) => (
                  <div key={f.id} className="p-3 bg-[#eef3fb] rounded-lg border border-[#dce8f7]">
                    <div className="flex items-start gap-3">
                      <span className="text-red-500 text-lg flex-shrink-0 mt-0.5"><Icon name="file" size={16} /></span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 break-words">
                          {f.display_name || f.filename}
                        </p>
                        {f.note && (
                          <p className="text-xs text-gray-500 mt-0.5 break-words">{f.note}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                            f.uploaded_by === 'teacher'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {f.uploaded_by === 'teacher' ? <><Icon name="cap" size={14} className="align-[-2px] mr-1" />Lehrer</> : <><Icon name="user" size={14} className="align-[-2px] mr-1" />Schüler</>}
                          </span>
                          <span className="text-xs text-gray-400">
                            {new Date(f.uploaded_at).toLocaleDateString('de-DE')}
                          </span>
                          <span
                            className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${f.seen ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-400'}`}
                          >
                            {f.seen ? <><Icon name="eye" size={14} className="align-[-2px] mr-1" />Gesehen</> : <><Icon name="eye" size={14} className="align-[-2px] mr-1" />–</>}
                          </span>
                          <span
                            className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${f.completed ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}
                          >
                            {f.completed ? '✓ Erledigt' : '✓ –'}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 flex-shrink-0">
                        <a
                          href={`/api/files/${f.id}/download`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:text-blue-700 text-sm"
                          title="Öffnen / Herunterladen"
                        >
                          <Icon name="download" size={16} />
                        </a>
                        <button
                          onClick={() => handleDeleteFile(f.id)}
                          className="text-red-400 hover:text-red-600 text-sm"
                          title="Löschen"
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
