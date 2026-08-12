'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Edit3,
  Eye,
  Download,
  FileCheck,
  RotateCcw,
  Palette,
  Sliders,
  CheckCircle,
  FileText,
  HelpCircle,
  AlertTriangle,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { AiInputSection } from '@/components/AiInputSection';
import { InvoiceReviewEditor } from '@/components/InvoiceReviewEditor';
import { InvoicePreview } from '@/components/InvoicePreview';
import { CustomizationPanel } from '@/components/CustomizationPanel';
import { DocumentUploadModal } from '@/components/DocumentUploadModal';
import { PdfSuccessModal } from '@/components/PdfSuccessModal';
import { InvoiceHistoryModal } from '@/components/InvoiceHistoryModal';
import { SettingsModal } from '@/components/SettingsModal';
import { InvoiceData, StoredInvoice } from '@/lib/types';
import { calculateInvoiceTotals, validateInvoice } from '@/lib/calculations';
import {
  getStoredSettings,
  saveStoredSettings,
  getStoredApiKey,
  getNextInvoiceNumber,
  getInvoiceHistory,
  saveInvoiceToHistory,
  deleteInvoiceFromHistory,
  getActiveDraft,
  saveActiveDraft,
  clearActiveDraft,
  UserSettings,
} from '@/lib/storage';
import { generateInvoicePdf, getInvoiceFilename } from '@/lib/pdfGenerator';
import { parseNaturalLanguageInvoice } from '@/lib/fallbackParser';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'prompt' | 'review' | 'preview'>('prompt');
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);

  // Settings & Storage
  const [settings, setSettings] = useState<UserSettings>(getStoredSettings());
  const [apiKey, setApiKey] = useState<string>('');
  const [history, setHistory] = useState<StoredInvoice[]>([]);
  const [draftSaved, setDraftSaved] = useState<boolean>(false);

  // Modals
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDocUploadOpen, setIsDocUploadOpen] = useState(false);
  const [isPdfSuccessOpen, setIsPdfSuccessOpen] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | undefined>(undefined);
  const [pdfBase64, setPdfBase64] = useState<string | undefined>(undefined);
  const [pdfInstance, setPdfInstance] = useState<any>(null);
  const [generatedFilename, setGeneratedFilename] = useState<string>('invoice.pdf');

  // Active Invoice State
  const [invoice, setInvoice] = useState<InvoiceData>(() => {
    const today = new Date().toISOString().split('T')[0];
    const initialItems = [
      {
        id: 'item-1',
        description: 'Search Engine Optimization of Website (Yearly)',
        quantity: 1,
        unit: 'Nos',
        rate: 15000,
        discount: 0,
        discountType: 'fixed' as const,
        taxRate: 0,
        amount: 15000,
      },
    ];

    const initialTaxes = {
      taxType: 'none' as const,
      gstType: 'intra' as const,
      cgstRate: 9,
      sgstRate: 9,
      igstRate: 18,
      vatRate: 5,
      customTaxName: 'Tax',
      customTaxRate: 18,
    };

    const initialTotals = calculateInvoiceTotals(initialItems, initialTaxes, 0, 'fixed', 0, 'INR');

    return {
      id: `inv-${Date.now()}`,
      seller: {
        name: 'ANAND KUMAR MISHRA',
        businessName: 'ANAND KUMAR MISHRA',
        address: 'House No. 177, B Block, Street No. 3,\nVinay Nagar, Agwanpur, Faridabad,\nHaryana - 121013',
        city: 'Faridabad',
        state: 'Haryana',
        pincode: '121013',
        country: 'India',
        email: '',
        phone: '',
        gstin: '',
        pan: '',
        website: '',
        additionalDetails: '',
      },
      client: {
        name: 'LAULS PRIVATE LIMITED',
        companyName: 'LAULS PRIVATE LIMITED',
        address: '33-B, Bata Hardware Road\nNIT, Faridabad, Haryana - 121001',
        city: 'Faridabad',
        state: 'Haryana',
        pincode: '121001',
        country: 'India',
        email: '',
        phone: '',
        gstin: '06AAACL3118P1ZF',
        pan: '',
      },
      invoice: {
        invoiceNumber: 'INV-2026-0812-001',
        invoiceDate: '2026-08-12',
        dueDate: '',
        currency: 'INR',
        currencySymbol: '₹',
        paymentTerms: 'Due on Receipt',
        poNumber: 'PO/26-27/0002',
        poDate: '2026-04-09',
        referenceNumber: '',
      },
      items: initialItems,
      taxes: initialTaxes,
      totals: initialTotals,
      payment: {
        accountName: 'Anand Kumar Mishra',
        bankName: 'Kotak Mahindra Bank',
        accountNumber: '2348822993',
        ifsc: 'KKBK0004587',
        swift: '',
        branch: 'NEW DELHI - EAST OF KAILASH II',
        upiId: '7703976645@kotakbank',
        paymentLink: '',
        customNote: '',
      },
      notes: '1. This invoice is for the pending SEO payment of ₹15,000 under the referenced purchase order.\n2. GST has not been charged on this invoice, as instructed by the vendor.\n3. Payment may be made using the bank/UPI details provided above.',
      terms: '1. Payment is required within 7 days of invoice date.\n2. Late payments may incur a 2% monthly interest fee.',
      branding: {
        template: 'professional-blue',
        primaryColor: '#1e3a8a',
        secondaryColor: '#3b82f6',
        fontFamily: 'sans',
        logoUrl: '',
        signatureUrl: '',
        signatureName: 'Anand Kumar Mishra',
        signatureDesignation: 'Authorized Signature',
        showSignature: true,
      },
      status: 'draft',
      createdAt: '2026-08-12',
      updatedAt: '2026-08-12',
    };
  });

  // Load storage on client mount
  useEffect(() => {
    const storedSet = getStoredSettings();
    setSettings(storedSet);
    setApiKey(getStoredApiKey());
    setHistory(getInvoiceHistory());

    const draft = getActiveDraft();
    if (draft) {
      setInvoice(draft);
    }
  }, []);

  // Debounced auto-save draft
  useEffect(() => {
    const timer = setTimeout(() => {
      saveActiveDraft(invoice);
      setDraftSaved(true);
      setTimeout(() => setDraftSaved(false), 2000);
    }, 1500);

    return () => clearTimeout(timer);
  }, [invoice]);

  // Validation
  const validationIssues = validateInvoice(invoice);

  // AI Extraction handler
  const handleAiGenerate = async (promptText: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/extract-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: promptText,
          userApiKey: apiKey,
          currentInvoice: invoice,
        }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        const extracted: Partial<InvoiceData> = json.data;

        // Merge with smart defaults
        const merged: InvoiceData = {
          ...invoice,
          id: `inv-${Date.now()}`,
          seller: {
            ...invoice.seller,
            ...(extracted.seller || {}),
          },
          client: {
            ...invoice.client,
            ...(extracted.client || {}),
          },
          invoice: {
            ...invoice.invoice,
            ...(extracted.invoice || {}),
            invoiceNumber: extracted.invoice?.invoiceNumber || getNextInvoiceNumber(settings.defaultPrefix),
            invoiceDate: extracted.invoice?.invoiceDate || new Date().toISOString().split('T')[0],
          },
          items: extracted.items && extracted.items.length > 0 ? extracted.items : invoice.items,
          taxes: {
            ...invoice.taxes,
            ...(extracted.taxes || {}),
          },
          payment: {
            ...invoice.payment,
            ...(extracted.payment || {}),
          },
          notes: extracted.notes || invoice.notes,
          terms: extracted.terms || invoice.terms,
          status: 'draft',
          updatedAt: new Date().toISOString(),
          sourceText: promptText,
        };

        // Recalculate totals strictly
        merged.totals = calculateInvoiceTotals(
          merged.items,
          merged.taxes,
          0,
          'fixed',
          0,
          merged.invoice.currency
        );

        setInvoice(merged);
        saveActiveDraft(merged);
        setActiveTab('review');
      }
    } catch (error) {
      console.error('Extraction error:', error);
      // Fallback local parsing
      const fallback = parseNaturalLanguageInvoice(promptText, settings.defaultPrefix);
      const merged: InvoiceData = {
        ...invoice,
        ...fallback,
        id: `inv-${Date.now()}`,
        totals: calculateInvoiceTotals(
          fallback.items || invoice.items,
          fallback.taxes || invoice.taxes,
          0,
          'fixed',
          0,
          fallback.invoice?.currency || 'INR'
        ),
      } as InvoiceData;
      setInvoice(merged);
      setActiveTab('review');
    } finally {
      setIsLoading(false);
    }
  };

  // PO apply handler
  const handleApplyPoData = (poData: any) => {
    const updated = { ...invoice };
    if (poData.poNumber) updated.invoice.poNumber = poData.poNumber;
    if (poData.poDate) updated.invoice.poDate = poData.poDate;
    if (poData.clientName) updated.client.companyName = poData.clientName;
    if (poData.clientAddress) updated.client.address = poData.clientAddress;
    if (poData.clientGstin) updated.client.gstin = poData.clientGstin;

    if (poData.items && poData.items.length > 0) {
      updated.items = poData.items.map((it: any, idx: number) => ({
        id: `item-po-${idx + 1}`,
        description: it.description || 'Service',
        quantity: it.quantity || 1,
        unit: 'Nos',
        rate: it.rate || 0,
        discount: 0,
        discountType: 'fixed' as const,
        taxRate: 0,
        amount: (it.quantity || 1) * (it.rate || 0),
      }));
    } else if (poData.poAmount && poData.poAmount > 0) {
      updated.items = [
        {
          id: 'item-po-1',
          description: poData.serviceDescription || 'Services as per Purchase Order',
          quantity: 1,
          unit: 'Nos',
          rate: poData.poAmount,
          discount: 0,
          discountType: 'fixed' as const,
          taxRate: 0,
          amount: poData.poAmount,
        },
      ];
    }

    updated.totals = calculateInvoiceTotals(
      updated.items,
      updated.taxes,
      0,
      'fixed',
      0,
      updated.invoice.currency
    );

    setInvoice(updated);
    setActiveTab('review');
  };

  // Generate PDF Handler
  const handleGeneratePdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const filename = getInvoiceFilename(
        invoice.client.companyName || invoice.client.name,
        invoice.invoice.invoiceNumber
      );
      setGeneratedFilename(filename);

      // Render high quality PDF
      const res = await generateInvoicePdf({
        elementId: 'invoice-render-target',
        filename: filename,
      });

      if (res.success && res.blobUrl) {
        setPdfBlobUrl(res.blobUrl);
        setPdfBase64(res.pdfBase64);
        setPdfInstance(res.pdfInstance || null);
        const updatedInvoice: InvoiceData = { ...invoice, status: 'generated' };
        setInvoice(updatedInvoice);
        saveInvoiceToHistory(updatedInvoice);
        setHistory(getInvoiceHistory());
        setIsPdfSuccessOpen(true);
      }
    } catch (e: any) {
      console.error('PDF error:', e);
      alert('Could not generate PDF: ' + (e?.message || 'Unknown error'));
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Duplicate Invoice
  const handleDuplicateInvoice = (targetInvoice: InvoiceData) => {
    const nextInvNo = getNextInvoiceNumber(settings.defaultPrefix);
    const duplicated: InvoiceData = {
      ...targetInvoice,
      id: `inv-${Date.now()}`,
      invoice: {
        ...targetInvoice.invoice,
        invoiceNumber: nextInvNo,
        invoiceDate: new Date().toISOString().split('T')[0],
      },
      status: 'draft',
    };
    setInvoice(duplicated);
    saveActiveDraft(duplicated);
    setActiveTab('review');
  };

  // New Invoice Reset
  const handleNewInvoice = () => {
    const nextInvNo = getNextInvoiceNumber(settings.defaultPrefix);
    const today = new Date().toISOString().split('T')[0];
    const newInv: InvoiceData = {
      id: `inv-${Date.now()}`,
      seller: { ...invoice.seller, ...(settings.savedSeller || {}) },
      client: {
        name: '',
        companyName: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        country: 'India',
        email: '',
        phone: '',
        gstin: '',
        pan: '',
      },
      invoice: {
        invoiceNumber: nextInvNo,
        invoiceDate: today,
        dueDate: '',
        currency: settings.defaultCurrency || 'INR',
        currencySymbol: settings.defaultCurrencySymbol || '₹',
        paymentTerms: settings.defaultPaymentTerms || 'Due on Receipt',
        poNumber: '',
        poDate: '',
        referenceNumber: '',
      },
      items: [
        {
          id: 'item-1',
          description: '',
          quantity: 1,
          unit: 'Nos',
          rate: 0,
          discount: 0,
          discountType: 'fixed',
          taxRate: 0,
          amount: 0,
        },
      ],
      taxes: {
        taxType: 'none',
        gstType: 'intra',
        cgstRate: 9,
        sgstRate: 9,
        igstRate: 18,
        vatRate: 5,
        customTaxName: 'Tax',
        customTaxRate: 18,
      },
      totals: calculateInvoiceTotals([], { taxType: 'none', gstType: 'intra', cgstRate: 9, sgstRate: 9, igstRate: 18, vatRate: 5, customTaxName: 'Tax', customTaxRate: 18 }, 0, 'fixed', 0, 'INR'),
      payment: { ...invoice.payment, ...(settings.savedPayment || {}) },
      notes: 'Thank you for your business.',
      terms: '1. Payment is required within 7 days of invoice date.',
      branding: { ...invoice.branding, ...(settings.savedBranding || {}) },
      status: 'draft',
      createdAt: today,
      updatedAt: today,
    };

    setInvoice(newInv);
    setInputText('');
    saveActiveDraft(newInv);
    setActiveTab('prompt');
  };

  // Delete invoice from history
  const handleDeleteInvoice = (id: string) => {
    deleteInvoiceFromHistory(id);
    setHistory(getInvoiceHistory());
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Navbar Header */}
      <Header
        onNewInvoice={handleNewInvoice}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        historyCount={history.length}
        draftSaved={draftSaved}
        onSaveDraft={() => {
          saveActiveDraft(invoice);
          setDraftSaved(true);
          setTimeout(() => setDraftSaved(false), 2000);
        }}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Navigation Tabs Bar */}
        <div className="flex items-center justify-between bg-white p-2 rounded-2xl border border-slate-200/80 shadow-subtle no-print">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('prompt')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'prompt'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>1. Natural Text AI</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('review')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'review'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Edit3 className="w-4 h-4" />
              <span>2. Review & Edit</span>
              {validationIssues.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-500" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>3. Live A4 Preview & Branding</span>
            </button>
          </div>

          {/* Quick PDF Trigger */}
          <button
            type="button"
            onClick={handleGeneratePdf}
            disabled={isGeneratingPdf}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-sm transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">
              {isGeneratingPdf ? 'Rendering PDF...' : 'Generate PDF'}
            </span>
          </button>
        </div>

        {/* TAB 1: AI Prompt Input */}
        {activeTab === 'prompt' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <AiInputSection
              inputText={inputText}
              setInputText={setInputText}
              onGenerate={handleAiGenerate}
              isLoading={isLoading}
              onOpenDocUpload={() => setIsDocUploadOpen(true)}
            />

            {/* Quick Helper Tips */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-1">
                <p className="font-bold text-slate-800">1. Type Naturally</p>
                <p className="text-slate-500">
                  Write client name, addresses, services, rates, and bank details without worrying about rigid forms.
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-1">
                <p className="font-bold text-slate-800">2. Tax & GST Control</p>
                <p className="text-slate-500">
                  Say "No GST" or "18% GST". The engine strictly adheres to your instructions without inventing taxes.
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-1">
                <p className="font-bold text-slate-800">3. A4 Downloadable PDF</p>
                <p className="text-slate-500">
                  Instant pixel-perfect A4 PDF generation with authentic Rupee (₹) symbols and corporate layouts.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Structured Review & Edit */}
        {activeTab === 'review' && (
          <div className="animate-in fade-in duration-200">
            <InvoiceReviewEditor
              invoice={invoice}
              onChange={(updated) => setInvoice(updated)}
              onPreview={() => setActiveTab('preview')}
              onGeneratePdf={handleGeneratePdf}
              isGeneratingPdf={isGeneratingPdf}
              validationErrors={validationIssues}
            />
          </div>
        )}

        {/* TAB 3: Live A4 Preview & Branding Customization */}
        {activeTab === 'preview' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Branding Panel */}
            <div className="no-print">
              <CustomizationPanel
                branding={invoice.branding}
                onChange={(updated) => setInvoice({ ...invoice, branding: updated })}
              />
            </div>

            {/* Action Bar */}
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-xs no-print">
              <div className="text-xs text-slate-600">
                <span className="font-bold text-slate-900">A4 Live Sheet Preview</span> (210mm x 297mm standard format)
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('review')}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Back to Editor
                </button>
                <button
                  type="button"
                  onClick={handleGeneratePdf}
                  disabled={isGeneratingPdf}
                  className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-200 disabled:opacity-50 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{isGeneratingPdf ? 'Generating...' : 'Download A4 PDF'}</span>
                </button>
              </div>
            </div>

            {/* A4 Live Invoice Canvas */}
            <InvoicePreview data={invoice} />
          </div>
        )}
      </main>

      {/* Hidden container strictly for PDF capture when on other tabs */}
      <div className="fixed left-[-9999px] top-[-9999px] no-print">
        <InvoicePreview data={invoice} />
      </div>

      {/* MODALS */}
      <DocumentUploadModal
        isOpen={isDocUploadOpen}
        onClose={() => setIsDocUploadOpen(false)}
        currentInvoice={invoice}
        onApplyPoData={handleApplyPoData}
        userApiKey={apiKey}
      />

      <PdfSuccessModal
        isOpen={isPdfSuccessOpen}
        onClose={() => setIsPdfSuccessOpen(false)}
        pdfInstance={pdfInstance}
        pdfBase64={pdfBase64}
        pdfBlobUrl={pdfBlobUrl}
        filename={generatedFilename}
        onEditInvoice={() => setActiveTab('review')}
        onCreateNew={handleNewInvoice}
      />

      <InvoiceHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onLoadInvoice={(inv) => {
          setInvoice(inv);
          setActiveTab('review');
        }}
        onDuplicateInvoice={handleDuplicateInvoice}
        onDeleteInvoice={handleDeleteInvoice}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={(s) => setSettings(s)}
        apiKey={apiKey}
        onSaveApiKey={(k) => setApiKey(k)}
      />
    </div>
  );
}
