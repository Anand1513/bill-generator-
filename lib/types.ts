export type TaxType = 'none' | 'gst' | 'igst' | 'vat' | 'custom';
export type GstType = 'intra' | 'inter'; // intra: CGST+SGST, inter: IGST
export type DiscountType = 'percentage' | 'fixed';
export type InvoiceTemplateId = 
  | 'professional-blue' 
  | 'classic-corporate' 
  | 'modern-minimal' 
  | 'elegant-dark' 
  | 'simple-freelancer';

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
  discount: number;
  discountType: DiscountType;
  taxRate: number; // percentage tax on this item if applicable
  amount: number; // line total = (qty * rate - discount)
}

export interface SellerInfo {
  name: string;
  businessName: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  email: string;
  phone: string;
  gstin: string;
  pan: string;
  website: string;
  additionalDetails: string;
}

export interface ClientInfo {
  name: string;
  companyName: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  email: string;
  phone: string;
  gstin: string;
  pan: string;
  shippingAddress?: string;
  additionalDetails?: string;
}

export interface InvoiceMeta {
  invoiceNumber: string;
  invoiceDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD or ''
  currency: string; // e.g. 'INR', 'USD', 'EUR', 'GBP', 'AED'
  currencySymbol: string; // '₹', '$', '€', '£', 'AED'
  paymentTerms: string; // 'Due on receipt', 'Net 15', 'Net 30'
  poNumber: string;
  poDate: string;
  referenceNumber: string;
}

export interface TaxSettings {
  taxType: TaxType;
  gstType: GstType;
  cgstRate: number; // e.g. 9
  sgstRate: number; // e.g. 9
  igstRate: number; // e.g. 18
  vatRate: number; // e.g. 5
  customTaxName: string; // e.g. "Service Tax"
  customTaxRate: number;
}

export interface InvoiceTotals {
  subtotal: number;
  itemDiscounts: number;
  extraDiscount: number;
  extraDiscountType: DiscountType;
  extraDiscountAmount: number;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  vatAmount: number;
  customTaxAmount: number;
  totalTax: number;
  shippingCharges: number;
  roundOff: number;
  grandTotal: number;
  amountInWords: string;
}

export interface PaymentDetails {
  accountName: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  swift: string;
  branch: string;
  upiId: string;
  paymentLink: string;
  customNote: string;
}

export interface BrandingSettings {
  template: InvoiceTemplateId;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: 'sans' | 'serif' | 'mono' | 'display';
  logoUrl: string; // data URL or empty
  signatureUrl: string;
  signatureName: string;
  signatureDesignation: string;
  showSignature: boolean;
}

export interface InvoiceData {
  id: string;
  seller: SellerInfo;
  client: ClientInfo;
  invoice: InvoiceMeta;
  items: LineItem[];
  taxes: TaxSettings;
  totals: InvoiceTotals;
  payment: PaymentDetails;
  notes: string;
  terms: string;
  branding: BrandingSettings;
  status: 'draft' | 'generated' | 'sent' | 'paid';
  createdAt: string;
  updatedAt: string;
  sourceText?: string;
  extractedFromDoc?: boolean;
}

export interface ExtractionResult {
  success: boolean;
  data: Partial<InvoiceData>;
  confidence: number;
  warnings?: string[];
  rawText?: string;
}

export interface ValidationIssue {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface StoredInvoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  date: string;
  amount: number;
  currencySymbol: string;
  status: 'draft' | 'generated' | 'sent' | 'paid';
  data: InvoiceData;
  updatedAt: string;
}
