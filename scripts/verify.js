const { parseNaturalLanguageInvoice } = require('../lib/fallbackParser.ts');
const { calculateInvoiceTotals } = require('../lib/calculations.ts');
const { convertAmountToWords } = require('../lib/numberToWords.ts');

console.log('--- Test 1: Number to Words ---');
console.log('15000 in INR:', convertAmountToWords(15000, 'INR'));
console.log('118000 in INR:', convertAmountToWords(118000, 'INR'));
console.log('1500.50 in USD:', convertAmountToWords(1500.50, 'USD'));

console.log('\n--- Test 2: Fallback Natural Language Parser with User Sample ---');
const userSamplePrompt = `Anand Kumar Mishra
House No. 177, B Block, Street No. 3, Vinay Nagar, Agwanpur, Faridabad, Haryana - 121013

Client: LAULS PRIVATE LIMITED
33-B, Bata Hardware Road, NIT, Faridabad, Haryana - 121001

Service: Search Engine Optimization of Website
Amount: 15000
GST: No GST

Invoice date: today

Payment:
Account Name: Anand Kumar Mishra
Bank: Kotak Mahindra Bank
Account Number: 2348822993
IFSC: KKBK0004587
UPI: 7703976645@kotakbank`;

const parsed = parseNaturalLanguageInvoice(userSamplePrompt);
console.log('Seller:', parsed.seller?.name, parsed.seller?.address);
console.log('Client:', parsed.client?.companyName, parsed.client?.address);
console.log('Items:', parsed.items);
console.log('Taxes:', parsed.taxes?.taxType);
console.log('Payment:', parsed.payment?.bankName, parsed.payment?.accountNumber, parsed.payment?.ifsc, parsed.payment?.upiId);
console.log('Totals:', parsed.totals);

console.log('\n--- Test 3: Hinglish prompt ---');
const hinglish = `LAULS ko 15k ka SEO bill bana do, GST nahi hai, payment Anand ke Kotak account mein karna.`;
const parsedHinglish = parseNaturalLanguageInvoice(hinglish);
console.log('Hinglish Parsed Client:', parsedHinglish.client?.companyName);
console.log('Hinglish Items:', parsedHinglish.items);
console.log('Hinglish Tax:', parsedHinglish.taxes?.taxType);
console.log('Hinglish Grand Total:', parsedHinglish.totals?.grandTotal);
