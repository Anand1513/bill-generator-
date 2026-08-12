import React, { useState } from 'react';
import { X, Save, Key, User, CreditCard, Hash, Check } from 'lucide-react';
import { UserSettings, saveStoredSettings, saveStoredApiKey } from '@/lib/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSaveSettings: (settings: UserSettings) => void;
  apiKey: string;
  onSaveApiKey: (key: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  apiKey,
  onSaveApiKey,
}) => {
  const [formSettings, setFormSettings] = useState<UserSettings>(settings);
  const [formApiKey, setFormApiKey] = useState<string>(apiKey);
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredSettings(formSettings);
    onSaveSettings(formSettings);
    saveStoredApiKey(formApiKey);
    onSaveApiKey(formApiKey);

    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100 mb-4">
          <h3 className="text-lg font-bold text-slate-900">Application Settings & Defaults</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="overflow-y-auto flex-1 space-y-6 pr-1">
          {/* 1. API Key Setup */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Key className="w-4 h-4 text-indigo-600" />
              <span>Gemini AI API Key (Optional)</span>
            </div>
            <p className="text-[11px] text-slate-500">
              If empty, the app runs smoothly with the built-in offline NLP & regex extraction engine. You can provide your Gemini key for enhanced multi-lingual parsing.
            </p>
            <input
              type="password"
              value={formApiKey}
              onChange={(e) => setFormApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full p-2 text-xs font-mono rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 bg-white"
            />
          </div>

          {/* 2. Numbering Prefix */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Hash className="w-4 h-4 text-indigo-600" />
              <span>Invoice Numbering Prefix</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Prefix (e.g. INV, BILL, ANAND)</label>
                <input
                  type="text"
                  value={formSettings.defaultPrefix}
                  onChange={(e) => setFormSettings({ ...formSettings, defaultPrefix: e.target.value.toUpperCase() })}
                  placeholder="INV"
                  className="w-full p-2 uppercase rounded-lg border border-slate-200 font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Default Currency</label>
                <select
                  value={formSettings.defaultCurrency}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      defaultCurrency: e.target.value,
                      defaultCurrencySymbol: e.target.value === 'INR' ? '₹' : '$',
                    })
                  }
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white font-semibold"
                >
                  <option value="INR">INR (₹ - Rupee)</option>
                  <option value="USD">USD ($ - Dollar)</option>
                  <option value="EUR">EUR (€ - Euro)</option>
                  <option value="GBP">GBP (£ - Pound)</option>
                </select>
              </div>
            </div>
          </div>

          {/* 3. Default Seller Info */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <User className="w-4 h-4 text-indigo-600" />
              <span>Default Business / Seller Profile</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="block text-[11px] text-slate-500 mb-1">Seller / Vendor Name</label>
                <input
                  type="text"
                  value={formSettings.savedSeller.name || ''}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      savedSeller: { ...formSettings.savedSeller, name: e.target.value },
                    })
                  }
                  placeholder="Anand Kumar Mishra"
                  className="w-full p-2 rounded-lg border border-slate-200"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] text-slate-500 mb-1">Business Address</label>
                <input
                  type="text"
                  value={formSettings.savedSeller.address || ''}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      savedSeller: { ...formSettings.savedSeller, address: e.target.value },
                    })
                  }
                  placeholder="House No. 177, B Block..."
                  className="w-full p-2 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">City</label>
                <input
                  type="text"
                  value={formSettings.savedSeller.city || ''}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      savedSeller: { ...formSettings.savedSeller, city: e.target.value },
                    })
                  }
                  placeholder="Faridabad"
                  className="w-full p-2 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">State</label>
                <input
                  type="text"
                  value={formSettings.savedSeller.state || ''}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      savedSeller: { ...formSettings.savedSeller, state: e.target.value },
                    })
                  }
                  placeholder="Haryana"
                  className="w-full p-2 rounded-lg border border-slate-200"
                />
              </div>
            </div>
          </div>

          {/* 4. Default Bank / UPI Info */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <CreditCard className="w-4 h-4 text-indigo-600" />
              <span>Default Payment & Bank Details</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Bank Name</label>
                <input
                  type="text"
                  value={formSettings.savedPayment.bankName || ''}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      savedPayment: { ...formSettings.savedPayment, bankName: e.target.value },
                    })
                  }
                  placeholder="Kotak Mahindra Bank"
                  className="w-full p-2 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Account Number</label>
                <input
                  type="text"
                  value={formSettings.savedPayment.accountNumber || ''}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      savedPayment: { ...formSettings.savedPayment, accountNumber: e.target.value },
                    })
                  }
                  placeholder="2348822993"
                  className="w-full p-2 rounded-lg border border-slate-200 font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">IFSC Code</label>
                <input
                  type="text"
                  value={formSettings.savedPayment.ifsc || ''}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      savedPayment: { ...formSettings.savedPayment, ifsc: e.target.value.toUpperCase() },
                    })
                  }
                  placeholder="KKBK0004587"
                  className="w-full p-2 rounded-lg border border-slate-200 font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">UPI ID</label>
                <input
                  type="text"
                  value={formSettings.savedPayment.upiId || ''}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      savedPayment: { ...formSettings.savedPayment, upiId: e.target.value },
                    })
                  }
                  placeholder="7703976645@kotakbank"
                  className="w-full p-2 rounded-lg border border-slate-200 font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm cursor-pointer"
            >
              {isSaved ? <Check className="w-4 h-4 text-white" /> : <Save className="w-4 h-4" />}
              <span>{isSaved ? 'Saved!' : 'Save Settings'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
