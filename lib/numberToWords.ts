/**
 * Converts numbers to words with support for:
 * 1. Indian numbering system (Lakhs, Crores) -> e.g. "Rupees Fifteen Thousand Four Hundred Fifty and Fifty Paise Only"
 * 2. International numbering system (Millions, Billions) -> e.g. "Fifteen Thousand Four Hundred Fifty Dollars and Fifty Cents Only"
 */

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen'
];

const TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
];

function convertBelowThousand(n: number): string {
  let str = '';
  if (n >= 100) {
    str += ONES[Math.floor(n / 100)] + ' Hundred ';
    n %= 100;
  }
  if (n >= 20) {
    str += TENS[Math.floor(n / 10)] + ' ';
    n %= 10;
  }
  if (n > 0) {
    str += ONES[n] + ' ';
  }
  return str.trim();
}

/**
 * Converts an integer in the Indian numbering system (Crore, Lakh, Thousand, Hundred)
 */
function convertIndianNumber(num: number): string {
  if (num === 0) return 'Zero';

  let result = '';

  const crore = Math.floor(num / 10000000);
  num %= 10000000;

  const lakh = Math.floor(num / 100000);
  num %= 100000;

  const thousand = Math.floor(num / 1000);
  num %= 1000;

  const remainder = num;

  if (crore > 0) {
    result += convertBelowThousand(crore) + ' Crore ';
  }
  if (lakh > 0) {
    result += convertBelowThousand(lakh) + ' Lakh ';
  }
  if (thousand > 0) {
    result += convertBelowThousand(thousand) + ' Thousand ';
  }
  if (remainder > 0) {
    result += convertBelowThousand(remainder);
  }

  return result.trim();
}

/**
 * Converts an integer in the Western international system (Billion, Million, Thousand)
 */
function convertInternationalNumber(num: number): string {
  if (num === 0) return 'Zero';

  let result = '';
  const billion = Math.floor(num / 1000000000);
  num %= 1000000000;

  const million = Math.floor(num / 1000000);
  num %= 1000000;

  const thousand = Math.floor(num / 1000);
  num %= 1000;

  const remainder = num;

  if (billion > 0) {
    result += convertBelowThousand(billion) + ' Billion ';
  }
  if (million > 0) {
    result += convertBelowThousand(million) + ' Million ';
  }
  if (thousand > 0) {
    result += convertBelowThousand(thousand) + ' Thousand ';
  }
  if (remainder > 0) {
    result += convertBelowThousand(remainder);
  }

  return result.trim();
}

export function convertAmountToWords(amount: number, currency: string = 'INR'): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '';
  }

  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  
  const wholePart = Math.floor(absAmount);
  const decimalPart = Math.round((absAmount - wholePart) * 100);

  const curr = currency.toUpperCase();
  const isIndian = curr === 'INR' || curr === 'RUPEES' || curr === '₹' || curr === 'RS';

  let words = '';

  if (isIndian) {
    const wholeWords = convertIndianNumber(wholePart);
    if (decimalPart > 0) {
      const decWords = convertIndianNumber(decimalPart);
      words = `Rupees ${wholeWords} and ${decWords} Paise Only`;
    } else {
      words = `Rupees ${wholeWords} Only`;
    }
  } else if (curr === 'USD' || curr === '$') {
    const wholeWords = convertInternationalNumber(wholePart);
    if (decimalPart > 0) {
      const decWords = convertInternationalNumber(decimalPart);
      words = `${wholeWords} US Dollars and ${decWords} Cents Only`;
    } else {
      words = `${wholeWords} US Dollars Only`;
    }
  } else if (curr === 'EUR' || curr === '€') {
    const wholeWords = convertInternationalNumber(wholePart);
    if (decimalPart > 0) {
      const decWords = convertInternationalNumber(decimalPart);
      words = `${wholeWords} Euros and ${decWords} Cents Only`;
    } else {
      words = `${wholeWords} Euros Only`;
    }
  } else if (curr === 'GBP' || curr === '£') {
    const wholeWords = convertInternationalNumber(wholePart);
    if (decimalPart > 0) {
      const decWords = convertInternationalNumber(decimalPart);
      words = `${wholeWords} Pounds and ${decWords} Pence Only`;
    } else {
      words = `${wholeWords} Pounds Only`;
    }
  } else if (curr === 'AED') {
    const wholeWords = convertInternationalNumber(wholePart);
    if (decimalPart > 0) {
      const decWords = convertInternationalNumber(decimalPart);
      words = `${wholeWords} Dirhams and ${decWords} Fils Only`;
    } else {
      words = `${wholeWords} Dirhams Only`;
    }
  } else {
    const wholeWords = convertInternationalNumber(wholePart);
    if (decimalPart > 0) {
      const decWords = convertInternationalNumber(decimalPart);
      words = `${curr} ${wholeWords} and ${decWords}/100 Only`;
    } else {
      words = `${curr} ${wholeWords} Only`;
    }
  }

  return (isNegative ? 'Negative ' : '') + words.replace(/\s+/g, ' ').trim();
}
