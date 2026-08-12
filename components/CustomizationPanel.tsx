import React, { useRef } from 'react';
import { Palette, Image as ImageIcon, Type, Layout, ShieldCheck, Trash2, PenTool } from 'lucide-react';
import { BrandingSettings, InvoiceTemplateId } from '@/lib/types';

interface CustomizationPanelProps {
  branding: BrandingSettings;
  onChange: (updated: BrandingSettings) => void;
}

const TEMPLATES: { id: InvoiceTemplateId; name: string; desc: string }[] = [
  { id: 'professional-blue', name: 'Professional Blue', desc: 'Industry-standard corporate navy layout (Default)' },
  { id: 'classic-corporate', name: 'Classic Corporate', desc: 'Traditional formal monochrome accounting layout' },
  { id: 'modern-minimal', name: 'Modern Minimal', desc: 'Clean typography with generous whitespace' },
  { id: 'elegant-dark', name: 'Elegant Dark', desc: 'High-contrast luxury theme for tech & agencies' },
  { id: 'simple-freelancer', name: 'Simple Freelancer', desc: 'Compact friendly layout for freelancers & dev' },
];

const PRESET_COLORS = [
  { name: 'Navy Corporate', primary: '#1e3a8a', secondary: '#3b82f6' },
  { name: 'Slate Minimal', primary: '#0f172a', secondary: '#475569' },
  { name: 'Emerald Trust', primary: '#065f46', secondary: '#10b981' },
  { name: 'Royal Indigo', primary: '#4338ca', secondary: '#6366f1' },
  { name: 'Burgundy Crimson', primary: '#881337', secondary: '#e11d48' },
  { name: 'Charcoal Dark', primary: '#18181b', secondary: '#71717a' },
];

export const CustomizationPanel: React.FC<CustomizationPanelProps> = ({ branding, onChange }) => {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const sigInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onChange({ ...branding, logoUrl: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSigUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onChange({ ...branding, signatureUrl: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-6">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
        <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
          <Palette className="w-4 h-4" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">Invoice Branding & Appearance</h3>
      </div>

      {/* 1. Template Selector */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2.5">
          <Layout className="w-3.5 h-3.5 text-indigo-600" />
          <span>Select Invoice Template</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange({ ...branding, template: t.id })}
              className={`p-3 rounded-xl border text-left transition-all ${
                branding.template === t.id
                  ? 'border-indigo-600 bg-indigo-50/50 shadow-xs ring-2 ring-indigo-100'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="font-bold text-xs text-slate-900">{t.name}</div>
              <div className="text-[10px] text-slate-500 mt-1 line-clamp-2">{t.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Color Palette */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2">
          <Palette className="w-3.5 h-3.5 text-indigo-600" />
          <span>Accent Color Palette</span>
        </label>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {PRESET_COLORS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onChange({ ...branding, primaryColor: p.primary, secondaryColor: p.secondary })}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                branding.primaryColor === p.primary ? 'border-slate-800 bg-slate-100 font-bold' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full shadow-xs" style={{ backgroundColor: p.primary }} />
              <span className="text-[11px] text-slate-700">{p.name}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-[11px]">Custom Primary:</span>
            <input
              type="color"
              value={branding.primaryColor}
              onChange={(e) => onChange({ ...branding, primaryColor: e.target.value })}
              className="w-8 h-8 rounded border border-slate-200 cursor-pointer p-0.5"
            />
            <span className="font-mono text-[11px] text-slate-700">{branding.primaryColor}</span>
          </div>
        </div>
      </div>

      {/* 3. Font Family */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2">
          <Type className="w-3.5 h-3.5 text-indigo-600" />
          <span>Typography Style</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {[
            { id: 'sans', name: 'Inter (Modern Sans)' },
            { id: 'serif', name: 'Merriweather (Classic Serif)' },
            { id: 'mono', name: 'JetBrains (Tech Mono)' },
            { id: 'display', name: 'Outfit (Clean Display)' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onChange({ ...branding, fontFamily: f.id as any })}
              className={`p-2.5 rounded-xl border text-center font-medium transition-all ${
                branding.fontFamily === f.id
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Company Logo & Signature */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
        {/* Logo Upload */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2">
            <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
            <span>Company Logo (Aspect Ratio Preserved)</span>
          </label>
          <div className="flex items-center gap-3">
            {branding.logoUrl ? (
              <div className="relative group p-2 border border-slate-200 rounded-xl bg-slate-50">
                <img src={branding.logoUrl} alt="Logo" className="max-h-12 max-w-[120px] object-contain" />
                <button
                  type="button"
                  onClick={() => onChange({ ...branding, logoUrl: '' })}
                  className="absolute -top-2 -right-2 p-1 bg-rose-600 text-white rounded-full shadow-xs hover:bg-rose-700"
                  title="Remove logo"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div className="text-xs text-slate-400 italic">No logo uploaded (no fake logo shown)</div>
            )}
            <input
              type="file"
              ref={logoInputRef}
              onChange={handleLogoUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer"
            >
              {branding.logoUrl ? 'Change Logo' : 'Upload Logo'}
            </button>
          </div>
        </div>

        {/* Signature */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2">
            <PenTool className="w-3.5 h-3.5 text-indigo-600" />
            <span>Authorized Signature</span>
          </label>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={branding.showSignature}
                  onChange={(e) => onChange({ ...branding, showSignature: e.target.checked })}
                  className="rounded text-indigo-600"
                />
                <span>Display signature area</span>
              </label>
            </div>
            {branding.showSignature && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={branding.signatureName}
                  onChange={(e) => onChange({ ...branding, signatureName: e.target.value })}
                  placeholder="Signatory Name"
                  className="p-1.5 text-xs border border-slate-200 rounded-lg flex-1"
                />
                <input
                  type="file"
                  ref={sigInputRef}
                  onChange={handleSigUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => sigInputRef.current?.click()}
                  className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  {branding.signatureUrl ? 'Change Sig' : 'Upload Sign'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
