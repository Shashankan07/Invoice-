export function numberToIndianWords(num: number): string {
  if (num === 0) return 'Zero Only';

  const a = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const convert = (n: number): string => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
    if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' ' + convert(n % 100) : '');
    if (n < 100000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + convert(n % 1000) : '');
    if (n < 10000000) return convert(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 !== 0 ? ' ' + convert(n % 100000) : '');
    return convert(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 !== 0 ? ' ' + convert(n % 10000000) : '');
  };

  return convert(Math.floor(num)) + ' Only';
}

export function generateInvoiceNumber(lastInvoiceNo?: string): string {
  if (!lastInvoiceNo) return '1001';
  // Try to parse number from string like INV-1001 or 1036
  const match = lastInvoiceNo.match(/\d+$/);
  if (match) {
    const numStr = match[0];
    const num = parseInt(numStr, 10);
    const nextNum = (num + 1).toString();
    // Preserve padding if any
    if (numStr.startsWith('0')) {
        return lastInvoiceNo.replace(numStr, nextNum.padStart(numStr.length, '0'));
    }
    return lastInvoiceNo.replace(numStr, nextNum);
  }
  return lastInvoiceNo + '-1';
}

export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}
