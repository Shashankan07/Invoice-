import { numberToIndianWords } from './utils';

export interface RawInvoiceItem {
  slNo?: number;
  description: string;
  hsnSac: string;
  unit: string;
  qty: number;
  rate: number;
}

export function calculateInvoice(items: RawInvoiceItem[], tempoCharge: number = 0) {
  let totalQty = 0;
  let amountBeforeTax = 0;

  const processedItems = items.map((item, index) => {
    // G17 = E17*F17 (Qty * Rate)
    const amount = item.qty * item.rate;
    totalQty += item.qty;
    amountBeforeTax += amount;
    return {
      ...item,
      slNo: index + 1,
      amount
    };
  });

  // Add tempo charge
  amountBeforeTax += (Number(tempoCharge) || 0);

  // G40 = G39 * 0.09 (CGST 9%)
  const cgst = Number((amountBeforeTax * 0.09).toFixed(2));
  // G41 = G39 * 0.09 (SGST 9%)
  const sgst = Number((amountBeforeTax * 0.09).toFixed(2));
  
  // G42 = G40 + G41
  const taxAmount = Number((cgst + sgst).toFixed(2));
  
  // G43 = ROUND(G39 + G42, 0)
  const amountAfterTax = Math.round(amountBeforeTax + taxAmount);
  
  const amountInWords = numberToIndianWords(amountAfterTax);

  return {
    items: processedItems,
    totals: {
      qty: totalQty,
      amountBeforeTax,
      cgst,
      sgst,
      taxAmount,
      amountAfterTax,
      amountInWords
    }
  };
}

// Predefined Items for Suggestions
export const PREDEFINED_ITEMS = [
  { description: "70MM X295X1195 LIGHT FITTINGS", hsnSac: "7209", unit: "NOS", rate: 1000 },
  { description: "SS FITTING 1800MMX2400MM", hsnSac: "7209", unit: "NOS", rate: 19600 },
  { description: "8MM NOB", hsnSac: "7209", unit: "NOS", rate: 9 },
  { description: "900MMX60MM DRUM", hsnSac: "7209", unit: "NOS", rate: 1000 },
  { description: "ALUMINIUM CHANNEL 1INCH", hsnSac: "7604", unit: "MTRS", rate: 150 },
  { description: "MS SHEET 2MM", hsnSac: "7209", unit: "KGS", rate: 65 },
  { description: "COPPER WIRE 1.5 SQMM", hsnSac: "8544", unit: "MTRS", rate: 25 },
  { description: "LED PANEL 12W", hsnSac: "9405", unit: "NOS", rate: 350 },
  { description: "PVC CONDUIT 1 INCH", hsnSac: "3917", unit: "MTRS", rate: 45 },
  { description: "MCB 32A 2 POLE", hsnSac: "8536", unit: "NOS", rate: 220 },
];
