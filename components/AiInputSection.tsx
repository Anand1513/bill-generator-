import React, { useState } from 'react';
import { Sparkles, Upload, FileCheck, ArrowRight, Lightbulb, RefreshCw, Wand2, ShieldAlert } from 'lucide-react';
import { SAMPLE_PROMPTS } from '@/lib/sampleData';

interface AiInputSectionProps {
  inputText: string;
  setInputText: (val: string) => void;
  onGenerate: (text: string) => Promise<void>;
  isLoading: boolean;
  onOpenDocUpload: () => void;
}

export const AiInputSection: React.FC<AiInputSectionProps> = ({
  inputText,
  setInputText,
  onGenerate,
  isLoading,
  onOpenDocUpload,
}) => {
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);

  const handleSelectSample = (sampleId: string) => {
    const found = SAMPLE_PROMPTS.find((p) => p.id === sampleId);
    if (found) {
      setSelectedPromptId(sampleId);
      setInputText(found.prompt);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onGenerate(inputText);
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200/80 shadow-subtle p-6 md:p-8 transition-all">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <Wand2 className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Describe Your Invoice in Simple Text</h2>
          </div>
          <p className="text-sm text-slate-500">
            Type or paste details in English, Hinglish, bullet points, or simple key-values. The AI will extract all fields and calculate totals strictly.
          </p>
        </div>

        {/* Upload PO Trigger */}
        <button
          type="button"
          onClick={onOpenDocUpload}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all hover:shadow-xs self-start md:self-auto"
        >
          <Upload className="w-4 h-4 text-indigo-600" />
          <span>Upload PO / Document</span>
        </button>
      </div>

      {/* Quick Sample Chips */}
      <div className="mb-4">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-2">
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          <span>Quick Examples:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSelectSample(sample.id)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                selectedPromptId === sample.id
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-300 font-semibold shadow-xs'
                  : 'bg-slate-50/80 hover:bg-slate-100 text-slate-600 border-slate-200/80'
              }`}
            >
              <span className="font-medium">{sample.title}</span>
              <span className="ml-1.5 text-[10px] text-slate-400">({sample.badge})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <textarea
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              setSelectedPromptId(null);
            }}
            placeholder="Enter your invoice details here in any format...&#10;&#10;Example:&#10;Anand Kumar Mishra&#10;House No. 177, B Block, Street No. 3, Vinay Nagar, Agwanpur, Faridabad, Haryana - 121013&#10;&#10;Client: LAULS PRIVATE LIMITED&#10;33-B, Bata Hardware Road, NIT, Faridabad, Haryana - 121001&#10;&#10;Service: Search Engine Optimization of Website&#10;Amount: 15000&#10;GST: No GST&#10;&#10;Invoice date: today&#10;&#10;Payment:&#10;Account Name: Anand Kumar Mishra&#10;Bank: Kotak Mahindra Bank&#10;Account Number: 2348822993&#10;IFSC: KKBK0004587&#10;UPI: 7703976645@kotakbank"
            rows={10}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3.5 text-sm font-mono text-slate-800 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all leading-relaxed"
          />

          {inputText && (
            <button
              type="button"
              onClick={() => {
                setInputText('');
                setSelectedPromptId(null);
              }}
              className="absolute top-3 right-3 text-xs text-slate-400 hover:text-slate-600 bg-white/80 px-2 py-1 rounded-md border border-slate-200"
            >
              Clear
            </button>
          )}
        </div>

        {/* Action bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-2">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldAlert className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>
              <strong>Zero-Invention Guarantee:</strong> AI will never fabricate GSTIN, PAN, or bank numbers.
            </span>
          </div>

          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 shadow-md shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95 cursor-pointer"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>Extracting & Structuring Invoice...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-indigo-200" />
                <span>Generate Structured Invoice</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
