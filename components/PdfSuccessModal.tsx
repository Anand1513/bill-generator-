import React from 'react';
import { CheckCircle2, Download, Printer, ExternalLink, Edit3, PlusCircle, X } from 'lucide-react';
import jsPDF from 'jspdf';
import { downloadPdfFile, triggerPrintInvoice } from '@/lib/pdfGenerator';

interface PdfSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfInstance: jsPDF | null;
  pdfBase64?: string;
  pdfBlobUrl?: string;
  filename: string;
  onEditInvoice: () => void;
  onCreateNew: () => void;
}

export const PdfSuccessModal: React.FC<PdfSuccessModalProps> = ({
  isOpen,
  onClose,
  pdfInstance,
  pdfBase64,
  pdfBlobUrl,
  filename,
  onEditInvoice,
  onCreateNew,
}) => {
  if (!isOpen) return null;

  const handleDownload = async () => {
    await downloadPdfFile(pdfInstance, pdfBase64, pdfBlobUrl, filename);
  };

  const handlePreviewPdf = () => {
    if (pdfBlobUrl) {
      window.open(pdfBlobUrl, '_blank');
    }
  };

  const handlePrint = () => {
    triggerPrintInvoice();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs no-print">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 text-center animate-in fade-in zoom-in duration-200 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>
        {/* Success Icon */}
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200/60 text-emerald-600 shadow-sm">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <h3 className="text-xl font-bold text-slate-900 mb-1">PDF Generated Successfully!</h3>
        <p className="text-xs text-indigo-700 font-bold mb-2 font-mono break-all bg-indigo-50/70 py-1.5 px-3 rounded-lg border border-indigo-100">
          {filename}
        </p>
        <p className="text-xs text-slate-600 mb-6">
          Your print-ready A4 industry-standard invoice is ready for download and printing.
        </p>

        {/* Action Buttons Grid */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-md shadow-indigo-200 transition-all cursor-pointer transform active:scale-98"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>

          <div className="grid grid-cols-1">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span>Print Invoice</span>
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100 flex gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditInvoice();
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Invoice</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onCreateNew();
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Create New</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
