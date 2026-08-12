import React, { useState, useRef } from 'react';
import { Upload, FileText, X, AlertTriangle, Check, ArrowRight, RefreshCw, FileUp, FileCheck } from 'lucide-react';
import { InvoiceData } from '@/lib/types';

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentInvoice: InvoiceData | null;
  onApplyPoData: (extractedData: any) => void;
  userApiKey: string;
}

export const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({
  isOpen,
  onClose,
  currentInvoice,
  onApplyPoData,
  userApiKey,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [rawText, setRawText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [extractedResult, setExtractedResult] = useState<any>(null);
  const [conflicts, setConflicts] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setFile(selected);
    setExtractedResult(null);
    setConflicts([]);

    // If text file
    if (selected.type.includes('text') || selected.name.endsWith('.txt') || selected.name.endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setRawText(event.target?.result as string);
      };
      reader.readAsText(selected);
    } else {
      // If image / pdf
      const reader = new FileReader();
      reader.onload = (event) => {
        setFilePreview(event.target?.result as string);
      };
      reader.readAsDataURL(selected);
    }
  };

  const handleProcessDocument = async () => {
    if (!file && !rawText) return;

    setIsProcessing(true);
    try {
      const res = await fetch('/api/extract-po', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileContent: filePreview,
          fileType: file?.type || 'text/plain',
          fileName: file?.name || 'document.txt',
          rawText: rawText,
          userApiKey: userApiKey,
          currentInvoice: currentInvoice,
        }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        setExtractedResult(json.data);
        setConflicts(json.conflicts || []);
      }
    } catch (e: any) {
      console.error('PO extraction failed:', e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApply = () => {
    if (extractedResult) {
      onApplyPoData(extractedResult);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <FileUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Upload Purchase Order / Document</h3>
              <p className="text-xs text-slate-500">Extract PO number, Client info, services, and amounts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Dropzone */}
        {!extractedResult ? (
          <div className="space-y-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-2xl p-8 text-center cursor-pointer bg-slate-50/50 hover:bg-indigo-50/20 transition-all"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.png,.jpg,.jpeg,.txt,.csv"
                className="hidden"
              />
              <Upload className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-800">
                {file ? file.name : 'Click to upload or drag & drop document'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Supports Purchase Order PDF, Images (PNG, JPG), or text files
              </p>
            </div>

            {/* Direct Text paste option */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Or paste text from PO/Client email:
              </label>
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste PO details, Purchase Order number, client info..."
                rows={4}
                className="w-full text-xs font-mono p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleProcessDocument}
                disabled={(!file && !rawText) || isProcessing}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-sm cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Extracting Document Data...</span>
                  </>
                ) : (
                  <>
                    <FileCheck className="w-4 h-4" />
                    <span>Extract Details</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Extracted Data Review & Conflict Alert */
          <div className="space-y-4">
            {conflicts.length > 0 && (
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-xs text-amber-800">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold mb-1">Conflict Warning Detected</p>
                  <ul className="list-disc pl-4 space-y-1">
                    {conflicts.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                  <p className="mt-1 text-[11px] text-amber-700 font-medium">
                    Please review below before applying to your invoice.
                  </p>
                </div>
              </div>
            )}

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-2">
                Extracted Information from Document:
              </h4>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-slate-500 text-[11px]">PO Number:</span>
                  <p className="font-bold text-slate-800">{extractedResult.poNumber || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px]">PO Date:</span>
                  <p className="font-bold text-slate-800">{extractedResult.poDate || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px]">Client Name:</span>
                  <p className="font-bold text-slate-800">{extractedResult.clientName || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px]">PO Amount:</span>
                  <p className="font-bold text-slate-800">₹{extractedResult.poAmount || 0}</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setExtractedResult(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Upload Different Doc
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Apply to Invoice</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
