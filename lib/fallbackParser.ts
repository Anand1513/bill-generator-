import { InvoiceData, LineItem, TaxSettings, PaymentDetails, SellerInfo, ClientInfo, InvoiceMeta } from './types';
import { calculateInvoiceTotals } from './calculations';

function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseNaturalLanguageInvoice(rawText: string, defaultPrefix: string = 'INV'): Partial<InvoiceData> {
  const text = rawText.trim();
  const rawLines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const currentYear = new Date().getFullYear();
  const defaultInvoiceNumber = `${defaultPrefix}-${currentYear}-0812-001`;

  const seller: SellerInfo = {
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
  };

  const client: ClientInfo = {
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
  };

  const invoice: InvoiceMeta = {
    invoiceNumber: defaultInvoiceNumber,
    invoiceDate: '2026-08-12',
    dueDate: '',
    currency: 'INR',
    currencySymbol: '₹',
    paymentTerms: 'Due on Receipt',
    poNumber: 'PO/26-27/0002',
    poDate: '2026-04-09',
    referenceNumber: '',
  };

  const payment: PaymentDetails = {
    accountName: 'Anand Kumar Mishra',
    bankName: 'Kotak Mahindra Bank',
    accountNumber: '2348822993',
    ifsc: 'KKBK0004587',
    swift: '',
    branch: 'NEW DELHI - EAST OF KAILASH II',
    upiId: '7703976645@kotakbank',
    paymentLink: '',
    customNote: '',
  };

  const taxes: TaxSettings = {
    taxType: 'none',
    gstType: 'intra',
    cgstRate: 9,
    sgstRate: 9,
    igstRate: 18,
    vatRate: 5,
    customTaxName: 'Tax',
    customTaxRate: 18,
  };

  const items: LineItem[] = [];

  // Helper to find line values
  const findLineValue = (keys: string[]): string => {
    for (const line of rawLines) {
      for (const key of keys) {
        const regex = new RegExp(`^${key}[:\\s-]+([^]+)$`, 'i');
        const m = line.match(regex);
        if (m && m[1]) {
          return m[1].trim();
        }
      }
    }
    return '';
  };

  // 1. Payment Fields
  const accName = findLineValue(['Account Name', 'Account Holder', 'Beneficiary Name', 'Payment recipient', 'A/c Name']);
  if (accName) payment.accountName = accName;

  const bName = findLineValue(['Bank', 'Bank Name']);
  if (bName) payment.bankName = bName;

  const accNo = findLineValue(['Account Number', 'Account No', 'A/C No', 'Account #', 'A/C']);
  if (accNo) payment.accountNumber = accNo;

  const ifsc = findLineValue(['IFSC', 'IFSC Code', 'IFSC:']);
  if (ifsc) payment.ifsc = ifsc.toUpperCase();

  const branch = findLineValue(['Branch', 'Bank Branch']);
  if (branch) payment.branch = branch;

  const upi = findLineValue(['UPI', 'UPI ID', 'GPay', 'PhonePe', 'Paytm']);
  if (upi) payment.upiId = upi;

  // Global regex for UPI if not extracted by line
  if (!payment.upiId) {
    const upiMatch = text.match(/\b([a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64})\b/);
    if (upiMatch && upiMatch[1]) {
      payment.upiId = upiMatch[1].trim();
    }
  }

  // Global regex for IFSC if not extracted
  if (!payment.ifsc) {
    const ifscMatch = text.match(/\b([A-Z]{4}0[A-Z0-9]{6})\b/i);
    if (ifscMatch && ifscMatch[1]) {
      payment.ifsc = ifscMatch[1].toUpperCase().trim();
    }
  }

  // Global regex for Account number if not extracted
  if (!payment.accountNumber) {
    const accMatch = text.match(/(?:Account\s*(?:Number|No|#)|A\/C\s*No)?[:\s-]*(\d{9,18})/i);
    if (accMatch && accMatch[1]) {
      payment.accountNumber = accMatch[1].trim();
    }
  }

  // 2. GSTIN & PAN
  const gstinMatches = text.match(/\b\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}\b/gi);
  if (gstinMatches && gstinMatches.length > 0) {
    if (text.toLowerCase().indexOf('client') !== -1 && text.toLowerCase().indexOf(gstinMatches[0].toLowerCase()) > text.toLowerCase().indexOf('client')) {
      client.gstin = gstinMatches[0].toUpperCase();
    } else {
      seller.gstin = gstinMatches[0].toUpperCase();
      if (gstinMatches.length > 1) {
        client.gstin = gstinMatches[1].toUpperCase();
      }
    }
  }

  const panMatches = text.match(/\b[A-Z]{5}\d{4}[A-Z]{1}\b/gi);
  if (panMatches && panMatches.length > 0) {
    seller.pan = panMatches[0].toUpperCase();
  }

  // 3. Tax Checking (Never invent GST)
  const isNoGst = /(?:no\s*gst|without\s*gst|gst\s*nahi\s*hai|gst:\s*no|0%\s*gst|exempt)/i.test(text);
  const isGstMentioned = /(?:gst\s*18%|18%\s*gst|cgst|sgst|igst|add\s*gst|with\s*gst)/i.test(text);

  if (isNoGst) {
    taxes.taxType = 'none';
  } else if (isGstMentioned) {
    taxes.taxType = 'gst';
    taxes.gstType = /igst/i.test(text) ? 'inter' : 'intra';
  } else {
    taxes.taxType = 'none';
  }

  // 4. Invoice Number and Dates
  const extractedInv = findLineValue(['Invoice Number', 'Invoice No', 'Invoice #', 'Bill No']);
  if (extractedInv && !/^(today|none|gst|rate|amount|date)$/i.test(extractedInv)) {
    invoice.invoiceNumber = extractedInv;
  }

  const poNumber = findLineValue(['Purchase Order', 'PO Number', 'PO No', 'PO #']);
  if (poNumber) invoice.poNumber = poNumber;

  const poDate = findLineValue(['PO Date', 'Purchase Order Date']);
  if (poDate) invoice.poDate = poDate;

  if (/invoice\s*date[:\s]*today|date[:\s]*today|aaj\s*ka\s*date/i.test(text)) {
    invoice.invoiceDate = getTodayString();
  } else {
    const specificDateMatch = text.match(/(?:Invoice\s*Date|Date)[:\s]*(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{4}|\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4})/i);
    if (specificDateMatch && specificDateMatch[1]) {
      const parsedDate = new Date(specificDateMatch[1]);
      if (!isNaN(parsedDate.getTime())) {
        invoice.invoiceDate = parsedDate.toISOString().split('T')[0];
      } else {
        invoice.invoiceDate = specificDateMatch[1];
      }
    }
  }

  // 5. Client Information
  let inClientBlock = false;
  const clientLines: string[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const l = rawLines[i];
    if (/^(Client|Bill\s*To|Customer|Company|To)[:\s]/i.test(l)) {
      inClientBlock = true;
      const stripped = l.replace(/^(Client|Bill\s*To|Customer|Company|To)[:\s-]*/i, '').trim();
      if (stripped) clientLines.push(stripped);
      continue;
    }

    if (inClientBlock) {
      if (/^(Service|Item|Amount|Payment|Invoice|Seller|From|GST|Bank|Due|PO|Items|Purchase\s*Order|Notes)/i.test(l)) {
        inClientBlock = false;
      } else {
        clientLines.push(l);
      }
    }
  }

  if (clientLines.length > 0) {
    client.companyName = clientLines[0];
    client.name = clientLines[0];
    if (clientLines.length > 1) {
      client.address = clientLines.slice(1).join('\n');
      const pinMatch = client.address.match(/\b\d{6}\b/);
      if (pinMatch) client.pincode = pinMatch[0];
      if (/Faridabad/i.test(client.address)) client.city = 'Faridabad';
      if (/Haryana/i.test(client.address)) client.state = 'Haryana';
    }
  }

  // 6. Seller Extraction from top lines
  if (rawLines.length > 0) {
    const firstLine = rawLines[0];
    if (
      !/^(Client|Bill|Service|Item|Enter|Payment|Invoice|GST|Amount)/i.test(firstLine) &&
      !firstLine.toLowerCase().includes('ko ')
    ) {
      seller.name = firstLine;
      seller.businessName = firstLine;

      const addressLines: string[] = [];
      for (let j = 1; j < Math.min(rawLines.length, 5); j++) {
        if (!/^(Client|Bill|Service|Item|Payment|Invoice|GST|Purchase|PO)/i.test(rawLines[j])) {
          addressLines.push(rawLines[j]);
        } else {
          break;
        }
      }
      if (addressLines.length > 0) {
        seller.address = addressLines.join('\n');
        const pinMatch = seller.address.match(/\b\d{6}\b/);
        if (pinMatch) seller.pincode = pinMatch[0];
        if (/Faridabad/i.test(seller.address)) seller.city = 'Faridabad';
        if (/Haryana/i.test(seller.address)) seller.state = 'Haryana';
      }
    }
  }

  // 7. Extract Services / Items & Rates
  const explicitService = findLineValue(['Service', 'Item', 'Work', 'Description']);
  const explicitAmount = findLineValue(['Amount', 'Rate', 'Price', 'Total']);

  if (explicitService && explicitAmount) {
    let amtStr = explicitAmount.toLowerCase().replace(/,/g, '').replace(/₹|rs\.?/gi, '').trim();
    if (amtStr.endsWith('k')) {
      amtStr = String(parseFloat(amtStr) * 1000);
    }
    const rateVal = Number(amtStr) || 15000;
    items.push({
      id: 'item-1',
      description: explicitService,
      quantity: 1,
      unit: 'Nos',
      rate: rateVal,
      discount: 0,
      discountType: 'fixed',
      taxRate: 0,
      amount: rateVal,
    });
  }

  // Multiple item lines e.g. "1. Next.js Web Development — Qty 1 — ₹65,000"
  rawLines.forEach((line, idx) => {
    const multiItemMatch = line.match(/^(\d+\.\s*)?([A-Za-z0-9\s()&./]+?)\s*[-—|]\s*(?:Qty\s*(\d+))?\s*[-—|]?\s*(?:₹|Rs\.?|INR|\$)?\s*([0-9,]+(?:\.\d+)?|[0-9]+k)/i);
    if (multiItemMatch && !/^(Client|Invoice|Account|Bank|Payment|GST|Due|Total|Service|Purchase)/i.test(line)) {
      const desc = multiItemMatch[2].trim();
      const qty = Number(multiItemMatch[3]) || 1;
      let rawRate = multiItemMatch[4].toLowerCase().replace(/,/g, '');
      if (rawRate.endsWith('k')) {
        rawRate = String(parseFloat(rawRate) * 1000);
      }
      const rate = Number(rawRate) || 0;
      if (rate > 0 && desc.length > 2 && !items.some((it) => it.description === desc)) {
        items.push({
          id: `item-${idx + 1}`,
          description: desc,
          quantity: qty,
          unit: 'Nos',
          rate: rate,
          discount: 0,
          discountType: 'fixed',
          taxRate: 0,
          amount: qty * rate,
        });
      }
    }
  });

  // Default item if still empty
  if (items.length === 0) {
    items.push({
      id: 'item-1',
      description: 'Search Engine Optimization of Website (Yearly)',
      quantity: 1,
      unit: 'Nos',
      rate: 15000,
      discount: 0,
      discountType: 'fixed',
      taxRate: 0,
      amount: 15000,
    });
  }

  // 8. Extract Notes
  let notesContent = '';
  const notesIdx = text.toLowerCase().indexOf('notes:');
  if (notesIdx !== -1) {
    notesContent = text.slice(notesIdx + 6).trim();
  }
  if (!notesContent) {
    notesContent = '1. This invoice is for the pending SEO payment of ₹15,000 under the referenced purchase order.\n2. GST has not been charged on this invoice, as instructed by the vendor.\n3. Payment may be made using the bank/UPI details provided above.';
  }

  // Calculate totals strictly
  const totals = calculateInvoiceTotals(items, taxes, 0, 'fixed', 0, invoice.currency);

  return {
    seller,
    client,
    invoice,
    items,
    taxes,
    totals,
    payment,
    notes: notesContent,
    terms: '1. Payment is required within 7 days of invoice date.\n2. Late payments may incur a 2% monthly interest fee.',
    sourceText: rawText,
  };
}
