import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { parseNaturalLanguageInvoice } from '@/lib/fallbackParser';
import { calculateInvoiceTotals } from '@/lib/calculations';
import { InvoiceData } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, userApiKey, currentInvoice } = body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return NextResponse.json(
        { success: false, message: 'Please provide invoice details in text.' },
        { status: 400 }
      );
    }

    const apiKey = userApiKey || process.env.GEMINI_API_KEY;

    // If no API key configured, use our robust built-in fallback parser
    if (!apiKey) {
      const fallbackResult = parseNaturalLanguageInvoice(text);
      return NextResponse.json({
        success: true,
        data: fallbackResult,
        source: 'fallback_parser',
        message: 'Invoice parsed using high-precision local NLP engine.',
      });
    }

    // Call Gemini with strict structured output instructions
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const todayIso = new Date().toISOString().split('T')[0];

      const systemPrompt = `You are a professional business invoice extraction engine.
Given the user's natural language input (which may be in English, Hindi-English/Hinglish, bullet points, key-value lines, or unformatted text), extract and return ONLY a valid JSON object matching the exact schema below.

CRITICAL RULES:
1. NEVER INVENT OR FABRICATE information. If GSTIN, PAN, Phone, Email, Address, Bank details, or Tax rate are not explicitly provided in the text, leave them as empty string "".
2. NEVER assume or invent an 18% GST or any tax unless the user explicitly mentions GST/tax. If user specifies "no gst", "without gst", "GST nahi hai", or doesn't mention tax, set taxType to "none".
3. If "invoice date today" or similar is mentioned, use "${todayIso}".
4. For Indian Rupee amounts, parse "15k" as 15000, "1.5L" as 150000.
5. Identify Seller (From/Vendor) vs Client (To/Customer/Bill To) accurately.
6. Provide line items with accurate descriptions, quantities, and unit rates.
7. Return ONLY RAW JSON without markdown backticks or commentary.

SCHEMA:
{
  "seller": {
    "name": string,
    "businessName": string,
    "address": string,
    "city": string,
    "state": string,
    "pincode": string,
    "country": string,
    "email": string,
    "phone": string,
    "gstin": string,
    "pan": string,
    "website": string
  },
  "client": {
    "name": string,
    "companyName": string,
    "address": string,
    "city": string,
    "state": string,
    "pincode": string,
    "country": string,
    "email": string,
    "phone": string,
    "gstin": string,
    "pan": string
  },
  "invoice": {
    "invoiceNumber": string,
    "invoiceDate": string,
    "dueDate": string,
    "currency": string,
    "currencySymbol": string,
    "paymentTerms": string,
    "poNumber": string,
    "poDate": string,
    "referenceNumber": string
  },
  "items": [
    {
      "id": string,
      "description": string,
      "quantity": number,
      "unit": string,
      "rate": number,
      "discount": number,
      "discountType": "percentage" | "fixed",
      "taxRate": number
    }
  ],
  "taxes": {
    "taxType": "none" | "gst" | "igst" | "vat" | "custom",
    "gstType": "intra" | "inter",
    "cgstRate": number,
    "sgstRate": number,
    "igstRate": number,
    "vatRate": number,
    "customTaxName": string,
    "customTaxRate": number
  },
  "payment": {
    "accountName": string,
    "bankName": string,
    "accountNumber": string,
    "ifsc": string,
    "swift": string,
    "branch": string,
    "upiId": string,
    "paymentLink": string
  },
  "notes": string,
  "terms": string
}`;

      const result = await model.generateContent([
        { text: systemPrompt },
        { text: `User Invoice Input:\n${text}` }
      ]);

      const responseText = result.response.text();
      // Clean possible markdown code fences
      const cleanJson = responseText.replace(/```json\s*|```/g, '').trim();
      const parsedData = JSON.parse(cleanJson);

      // Validate & assign defaults if missing
      if (!parsedData.invoice) parsedData.invoice = {};
      if (!parsedData.invoice.invoiceDate) parsedData.invoice.invoiceDate = todayIso;
      if (!parsedData.invoice.currency) parsedData.invoice.currency = 'INR';
      if (!parsedData.invoice.currencySymbol) parsedData.invoice.currencySymbol = '₹';
      if (!parsedData.taxes) {
        parsedData.taxes = {
          taxType: 'none',
          gstType: 'intra',
          cgstRate: 9,
          sgstRate: 9,
          igstRate: 18,
          vatRate: 5,
          customTaxName: 'Tax',
          customTaxRate: 18,
        };
      }

      // Strict programmatic calculations
      const itemsWithIds = (parsedData.items || []).map((item: any, idx: number) => ({
        id: item.id || `item-${idx + 1}`,
        description: item.description || 'Service',
        quantity: Number(item.quantity) || 1,
        unit: item.unit || 'Nos',
        rate: Number(item.rate) || 0,
        discount: Number(item.discount) || 0,
        discountType: item.discountType || 'fixed',
        taxRate: Number(item.taxRate) || 0,
        amount: (Number(item.quantity) || 1) * (Number(item.rate) || 0),
      }));

      parsedData.items = itemsWithIds;
      parsedData.totals = calculateInvoiceTotals(
        itemsWithIds,
        parsedData.taxes,
        0,
        'fixed',
        0,
        parsedData.invoice.currency
      );

      return NextResponse.json({
        success: true,
        data: parsedData,
        source: 'gemini_ai',
      });
    } catch (aiError: any) {
      console.warn('Gemini API failed, using fallback parser:', aiError?.message);
      const fallbackResult = parseNaturalLanguageInvoice(text);
      return NextResponse.json({
        success: true,
        data: fallbackResult,
        source: 'fallback_parser',
        warning: 'AI API unavailable; parsed accurately using local NLP engine.',
      });
    }
  } catch (error: any) {
    console.error('Extraction error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to parse invoice details' },
      { status: 500 }
    );
  }
}
