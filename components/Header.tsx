import React from 'react';
import { FileText, History, Settings, Sparkles, CheckCircle2, RefreshCw, PlusCircle } from 'lucide-react';

interface HeaderProps {
  onNewInvoice: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
  historyCount: number;
  draftSaved: boolean;
  onSaveDraft: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onNewInvoice,
  onOpenHistory,
  onOpenSettings,
  historyCount,
  draftSaved,
  onSaveDraft,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={onNewInvoice}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-blue-600 to-indigo-800 flex items-center justify-center text-white shadow-md shadow-indigo-200">
            <Sparkles className="w-5 h-5 text-indigo-100" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-slate-900 tracking-tight">InvoiceAgent</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                AI Powered
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">Industry-standard business invoice creator</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Save Draft Status */}
          <button
            onClick={onSaveDraft}
            className={`hidden md:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all ${
              draftSaved
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
            title="Save current invoice draft"
          >
            {draftSaved ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Draft Saved</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                <span>Save Draft</span>
              </>
            )}
          </button>

          {/* History Modal Trigger */}
          <button
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg text-slate-700 bg-slate-100/80 hover:bg-slate-200/80 border border-slate-200 transition-colors"
          >
            <History className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-bold bg-indigo-600 text-white rounded-full">
                {historyCount}
              </span>
            )}
          </button>

          {/* Settings Modal Trigger */}
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg text-slate-700 bg-slate-100/80 hover:bg-slate-200/80 border border-slate-200 transition-colors"
            title="Settings & Defaults"
          >
            <Settings className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          {/* New Invoice Button */}
          <button
            onClick={onNewInvoice}
            className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Invoice</span>
          </button>
        </div>
      </div>
    </header>
  );
};
