import { InvoiceData, StoredInvoice, SellerInfo, PaymentDetails, BrandingSettings } from './types';

const STORAGE_KEYS = {
  INVOICE_HISTORY: 'ai_invoice_history_v1',
  ACTIVE_DRAFT: 'ai_invoice_active_draft_v1',
  INVOICE_COUNTER: 'ai_invoice_counter_v1',
  USER_SETTINGS: 'ai_invoice_user_settings_v1',
  USER_API_KEY: 'ai_invoice_gemini_api_key_v1',
};

export interface UserSettings {
  defaultPrefix: string;
  defaultCurrency: string;
  defaultCurrencySymbol: string;
  defaultPaymentTerms: string;
  savedSeller: Partial<SellerInfo>;
  savedPayment: Partial<PaymentDetails>;
  savedBranding: Partial<BrandingSettings>;
}

export const DEFAULT_SETTINGS: UserSettings = {
  defaultPrefix: 'INV',
  defaultCurrency: 'INR',
  defaultCurrencySymbol: '₹',
  defaultPaymentTerms: 'Due on Receipt',
  savedSeller: {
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
  savedPayment: {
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
  savedBranding: {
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
};

export function getStoredSettings(): UserSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: UserSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export function getStoredApiKey(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(STORAGE_KEYS.USER_API_KEY) || '';
}

export function saveStoredApiKey(key: string): void {
  if (typeof window === 'undefined') return;
  if (key) {
    localStorage.setItem(STORAGE_KEYS.USER_API_KEY, key.trim());
  } else {
    localStorage.removeItem(STORAGE_KEYS.USER_API_KEY);
  }
}

export function getNextInvoiceNumber(prefix?: string): string {
  const currentYear = new Date().getFullYear();
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const dateSegment = `${month}${day}`;
  const settings = getStoredSettings();
  const activePrefix = prefix || settings.defaultPrefix || 'INV';

  if (typeof window === 'undefined') {
    return `${activePrefix}-${currentYear}-${dateSegment}-001`;
  }

  try {
    const rawCounter = localStorage.getItem(STORAGE_KEYS.INVOICE_COUNTER);
    let counterObj = rawCounter ? JSON.parse(rawCounter) : {};
    const key = `${activePrefix}-${currentYear}`;
    const nextSeq = (counterObj[key] || 0) + 1;
    const formattedSeq = String(nextSeq).padStart(3, '0');
    return `${activePrefix}-${currentYear}-${dateSegment}-${formattedSeq}`;
  } catch {
    return `${activePrefix}-${currentYear}-${dateSegment}-001`;
  }
}

export function incrementInvoiceCounter(invoiceNumber: string): void {
  if (typeof window === 'undefined') return;
  try {
    const match = invoiceNumber.match(/^([A-Za-z0-9]+)-(\d{4})/);
    if (match) {
      const prefix = match[1];
      const year = match[2];
      const rawCounter = localStorage.getItem(STORAGE_KEYS.INVOICE_COUNTER);
      let counterObj = rawCounter ? JSON.parse(rawCounter) : {};
      const key = `${prefix}-${year}`;
      counterObj[key] = (counterObj[key] || 0) + 1;
      localStorage.setItem(STORAGE_KEYS.INVOICE_COUNTER, JSON.stringify(counterObj));
    }
  } catch (e) {
    console.error('Failed to increment invoice counter:', e);
  }
}

export function getInvoiceHistory(): StoredInvoice[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INVOICE_HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveInvoiceToHistory(invoice: InvoiceData): void {
  if (typeof window === 'undefined') return;
  try {
    const history = getInvoiceHistory();
    const storedItem: StoredInvoice = {
      id: invoice.id,
      invoiceNumber: invoice.invoice.invoiceNumber,
      clientName: invoice.client.companyName || invoice.client.name || 'LAULS PRIVATE LIMITED',
      date: invoice.invoice.invoiceDate,
      amount: invoice.totals.grandTotal,
      currencySymbol: invoice.invoice.currencySymbol,
      status: invoice.status,
      data: invoice,
      updatedAt: new Date().toISOString(),
    };

    const existingIdx = history.findIndex((h) => h.id === invoice.id || h.invoiceNumber === invoice.invoice.invoiceNumber);
    if (existingIdx >= 0) {
      history[existingIdx] = storedItem;
    } else {
      history.unshift(storedItem);
    }

    localStorage.setItem(STORAGE_KEYS.INVOICE_HISTORY, JSON.stringify(history));
    incrementInvoiceCounter(invoice.invoice.invoiceNumber);
  } catch (e) {
    console.error('Failed to save invoice to history:', e);
  }
}

export function deleteInvoiceFromHistory(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const history = getInvoiceHistory();
    const filtered = history.filter((h) => h.id !== id);
    localStorage.setItem(STORAGE_KEYS.INVOICE_HISTORY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to delete invoice:', e);
  }
}

export function getActiveDraft(): InvoiceData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_DRAFT);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveActiveDraft(draft: InvoiceData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_DRAFT, JSON.stringify(draft));
  } catch (e) {
    console.error('Failed to save draft:', e);
  }
}

export function clearActiveDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_DRAFT);
  } catch (e) {
    console.error('Failed to clear draft:', e);
  }
}
