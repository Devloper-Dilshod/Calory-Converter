// O'zbek tilida raqamlarni so'zga aylantirish

const ones = ['', 'bir', 'ikki', 'uch', 'to\'rt', 'besh', 'olti', 'yetti', 'sakkiz', 'to\'qqiz'];
const tens = ['', 'o\'n', 'yigirma', 'o\'ttiz', 'qirq', 'ellik', 'oltmish', 'yetmish', 'sakson', 'to\'qson'];

export function numberToUzbek(num: number | undefined): string {
  if (num === undefined || num === null) return '';
  
  // Kasr qismini ajratish
  const isDecimal = !Number.isInteger(num);
  const integerPart = Math.floor(num);
  const decimalPart = isDecimal ? Math.round((num - integerPart) * 10) : 0;
  
  if (integerPart === 0) {
    return isDecimal ? `nol butun ${ones[decimalPart]}` : 'nol';
  }
  
  let result = convertInteger(integerPart);
  
  if (isDecimal && decimalPart > 0) {
    result += ` butun ${ones[decimalPart]}`;
  }
  
  return result;
}

function convertInteger(num: number): string {
  if (num === 0) return '';
  if (num < 10) return ones[num];
  if (num < 100) return convertTens(num);
  if (num < 1000) return convertHundreds(num);
  if (num < 1000000) return convertThousands(num);
  return num.toString(); // Juda katta raqamlar uchun
}

function convertTens(num: number): string {
  if (num < 10) return ones[num];
  
  const ten = Math.floor(num / 10);
  const one = num % 10;
  
  if (one === 0) return tens[ten];
  return `${tens[ten]} ${ones[one]}`;
}

function convertHundreds(num: number): string {
  const hundred = Math.floor(num / 100);
  const remainder = num % 100;
  
  let result = hundred === 1 ? 'yuz' : `${ones[hundred]} yuz`;
  
  if (remainder > 0) {
    result += ` ${convertTens(remainder)}`;
  }
  
  return result;
}

function convertThousands(num: number): string {
  const thousand = Math.floor(num / 1000);
  const remainder = num % 1000;
  
  let result = thousand === 1 ? 'ming' : `${convertInteger(thousand)} ming`;
  
  if (remainder > 0) {
    result += ` ${convertHundreds(remainder)}`;
  }
  
  return result;
}

// Matnda barcha raqamlarni o'zbek tiliga o'girish
export function convertNumbersInText(text: string): string {
  // Kasr raqamlarni topish (masalan: 7.8, 43.5)
  text = text.replace(/(\d+)\.(\d+)/g, (match, int, dec) => {
    const intPart = numberToUzbek(parseInt(int));
    const decPart = ones[parseInt(dec)] || dec;
    return `${intPart} butun ${decPart}`;
  });
  
  // Butun raqamlarni topish
  text = text.replace(/\d+/g, (match) => {
    return numberToUzbek(parseInt(match));
  });
  
  return text;
}
