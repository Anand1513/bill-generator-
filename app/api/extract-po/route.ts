import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { calculateInvoiceTotals } from '@/lib/calculations';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fileContent, fileType, fileName, rawText, userApiKey, currentInvoice } = body;

    const apiKey = userApiKey || process.env.GEMINI_API_KEY;

    let extractedData: any = {};

    if (apiKey && fileContent) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const isImage = fileType?.startsWith('image/');
        const isPdf = fileType === 'application/pdf';

        const prompt = `You are a document analyzer specializing in Purchase Orders (PO), client agreements, and invoices.
Analyze the provided document and extract key fields into a structured JSON object.
Return ONLY valid JSON matching this schema:
{
  "clientName": string,
  "clientAddress": string,
  "clientGstin": string,
  "clientEmail": string,
  "clientPhone": string,
  "poNumber": string,
  "poDate": string,
  "serviceDescription": string,
  "items": [
    {
      "description": string,
      "quantity": number,
      "rate": number,
      "amount": number
    }
  ],
  "poAmount": number,
  "paymentTerms": string
}

DO NOT invent fake information. If a field is not present, set it to empty string "".`;

        let contents: any[] = [{ text: prompt }];

        if (isImage) {
          const base64Data = fileContent.split(',')[1] || fileContent;
          contents.push({
            inlineData: {
              data: base64Data,
              mimeType: fileType,
            },
          });
        } else if (rawText) {
          contents.push({ text: `Document content:\n${rawText}` });
        } else {
          contents.push({ text: `Uploaded File Name: ${fileName}` });
        }

        const result = await model.generateContent(contents);
        const text = result.response.text().replace(/```json\s*|```/g, '').trim();
        extractedData = JSON.parse(text);
      } catch (e: any) {
        console.warn('PO AI extraction error:', e?.message);
      }
    }

    // Fallback extraction from rawText if AI not available or empty
    if (!extractedData.poNumber && rawText) {
      const poNumMatch = rawText.match(/(?:PO\s*(?:Number|No|#)|Purchase\s*Order\s*(?:No|#)?)[:\s-]*([A-Z0-9\-_/]{3,30})/i);
      const poDateMatch = rawText.match(/(?:PO\s*Date|Date)[:\s]*(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{4})/i);
      const clientMatch = rawText.match(/(?:Buyer|Client|Customer|Issued\s*To|Bill\s*To)[:\s]+([^\n]+)/i);
      const amountMatch = rawText.match(/(?:Total\s*Amount|PO\s*Value|Total\s*Value|Grand\s*Total|₹|Rs\.?)[:\s]*([0-9,]+(?:\.\d+)?)/i);

      extractedData = {
        poNumber: poNumMatch ? poNumMatch[1].trim() : (fileName.replace(/\.[^/.]+$/, '') || 'PO-2026-001'),
        poDate: poDateMatch ? poDateMatch[1] : new Date().toISOString().split('T')[0],
        clientName: clientMatch ? clientMatch[1].trim() : '',
        clientAddress: '',
        clientGstin: '',
        poAmount: amountMatch ? Number(amountMatch[1].replace(/,/g, '')) : 0,
        serviceDescription: 'Services as per Purchase Order',
        items: [],
      };
    }

    // Conflict detection
    const conflicts: string[] = [];
    if (currentInvoice) {
      if (
        extractedData.clientName &&
        currentInvoice.client?.companyName &&
        extractedData.clientName.toLowerCase() !== currentInvoice.client.companyName.toLowerCase()
      ) {
        conflicts.push(
          `Client name in PO ("${extractedData.clientName}") differs from current client ("${currentInvoice.client.companyName}").`
        );
      }

      if (
        extractedData.poAmount &&
        currentInvoice.totals?.grandTotal &&
        Math.abs(extractedData.poAmount - currentInvoice.totals.grandTotal) > 1
      ) {
        conflicts.push(
          `PO amount (${extractedData.poAmount}) differs from current invoice grand total (${currentInvoice.totals.grandTotal}).`
        );
      }
    }

    return NextResponse.json({
      success: true,
      data: extractedData,
      conflicts,
    });
  } catch (error: any) {
    console.error('PO extraction route error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to process document' },
      { status: 500 }
    );
  }
}
