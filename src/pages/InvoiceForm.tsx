import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, Invoice } from '../db/api';
import { calculateInvoice, RawInvoiceItem, PREDEFINED_ITEMS } from '../lib/invoiceLogic';
import { generateInvoiceNumber } from '../lib/utils';
import { parseInvoiceItems } from '../services/aiService';
import { InvoicePreview } from '../components/InvoicePreview';
import { Save, Printer, Sparkles, Plus, Trash2, Download } from 'lucide-react';
import { format } from 'date-fns';

export default function InvoiceForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const printRef = useRef<HTMLDivElement>(null);

  const [invoice, setInvoice] = useState<Partial<Invoice>>({
    invoiceNo: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    vendorCode: '',
    ourDcNo: '',
    ourDcDate: '',
    transportMode: '',
    yourPoNo: '',
    yourPoDate: '',
    vehicleNo: '',
    yourDcNo: '',
    yourDcDate: '',
    eWayNo: '',
    billToParty: { name: '', address: '', gstin: '', state: 'KARNATAKA', code: '29' },
    items: [],
    tempoCharge: 0,
    totals: { qty: 0, amountBeforeTax: 0, cgst: 0, sgst: 0, taxAmount: 0, amountAfterTax: 0, amountInWords: '' }
  });

  const [aiText, setAiText] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    async function load() {
      if (id) {
        const existing = await api.getInvoice(id);
        if (existing) setInvoice(existing);
      } else {
        const lastInv = await api.getLastInvoice();
        setInvoice(prev => ({ 
          ...prev, 
          invoiceNo: generateInvoiceNumber(lastInv?.invoiceNo || 'INV-1035') 
        }));
      }
    }
    load();
  }, [id]);

  const updateField = (field: string, value: any) => {
    setInvoice(prev => ({ ...prev, [field]: value }));
  };

  const updateBillTo = (field: string, value: any) => {
    setInvoice(prev => ({ ...prev, billToParty: { ...prev.billToParty!, [field]: value } }));
  };

  const handleItemsChange = (newItems: RawInvoiceItem[], tempoCharge: number = invoice.tempoCharge || 0) => {
    const { items, totals } = calculateInvoice(newItems, tempoCharge);
    setInvoice(prev => ({ ...prev, items, totals, tempoCharge }));
  };

  const addItem = () => {
    handleItemsChange([...(invoice.items || []), { description: '', hsnSac: '7209', unit: 'NOS', qty: 1, rate: 0 }]);
  };

  const updateItem = (index: number, field: keyof RawInvoiceItem, value: any) => {
    const newItems = [...(invoice.items || [])];
    newItems[index] = { ...newItems[index], [field]: value };
    handleItemsChange(newItems);
  };

  const removeItem = (index: number) => {
    const newItems = invoice.items?.filter((_, i) => i !== index) || [];
    handleItemsChange(newItems);
  };

  const handleAiParse = async () => {
    if (!aiText.trim()) return;
    setIsAiLoading(true);
    const parsedItems = await parseInvoiceItems(aiText);
    if (parsedItems.length > 0) {
      handleItemsChange([...(invoice.items || []), ...parsedItems]);
      setAiText('');
    }
    setIsAiLoading(false);
  };

  const handleSave = async () => {
    try {
      const invToSave = { ...invoice, createdAt: invoice.createdAt || Date.now() } as Invoice;
      if (id) {
        invToSave.id = id;
        await api.updateInvoice(id, invToSave);
      } else {
        const newId = await api.addInvoice(invToSave);
        if (newId) {
          navigate(`/invoices/${newId}`, { replace: true });
        }
      }

      // Automatically save to customers if it doesn't exist by name
      if (invToSave.billToParty?.name) {
        const customers = await api.getCustomers();
        const existingCust = customers.find(c => c.name === invToSave.billToParty?.name);
        if (!existingCust) {
          await api.addCustomer({
             name: invToSave.billToParty.name,
             address: invToSave.billToParty.address,
             gstin: invToSave.billToParty.gstin,
             state: invToSave.billToParty.state,
             stateCode: invToSave.billToParty.code
          });
        }
      }

      alert('Saved Successfully!');
    } catch (e) {
      console.error(e);
      alert('Error saving invoice');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = async () => {
    try {
      const ExcelJS = await import('exceljs');
      const { saveAs } = await import('file-saver');

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Invoice');

      // 1. Fetch the logo image
      let logoId;
      try {
        const savedLogoData = localStorage.getItem('custom_invoice_logo');
        let customImageBase64 = null;
        if (savedLogoData) {
           try {
              const parsed = JSON.parse(savedLogoData);
              if (parsed.image) {
                 customImageBase64 = parsed.image;
              }
           } catch(e){}
        }

        if (customImageBase64) {
           const base64Data = customImageBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
           logoId = workbook.addImage({
             base64: base64Data,
             extension: 'png',
           });
        } else {
          const response = await fetch('/logo.png');
          if (response.ok) {
            const arrayBuffer = await response.arrayBuffer();
            // Add image to workbook by buffer
            logoId = workbook.addImage({
              buffer: arrayBuffer,
              extension: 'png',
            });
          }
        }
      } catch (e) {
        console.warn("Could not load logo for Excel export", e);
      }

      // Add space for the logo
      worksheet.addRow([]);
      worksheet.addRow([]);
      worksheet.addRow([]);
      worksheet.addRow([]);

      // Insert the image into the worksheet if available
      if (logoId !== undefined) {
        worksheet.addImage(logoId, {
          tl: { col: 0, row: 0 },
          ext: { width: 160, height: 60 }
        });
      }

      // Header Data
      worksheet.addRow(["M/S, SMART ENGINEERING WORKS"]);
      worksheet.addRow(["Invoice No:", invoice.invoiceNo, "Invoice Date:", invoice.invoiceDate ? format(new Date(invoice.invoiceDate), 'dd-MM-yyyy') : '', "Vendor Code:", invoice.vendorCode]);
      worksheet.addRow(["OUR DC No:", invoice.ourDcNo, "DC Date:", invoice.ourDcDate, "Transport Mode:", invoice.transportMode]);
      worksheet.addRow(["YOUR PO NO:", invoice.yourPoNo, "PO Date:", invoice.yourPoDate, "Vehicle No:", invoice.vehicleNo]);
      worksheet.addRow(["YOUR DC NO:", invoice.yourDcNo, "DC Date:", invoice.yourDcDate, "E-way No:", invoice.eWayNo]);
      worksheet.addRow([]);
      worksheet.addRow(["Bill to Party"]);
      worksheet.addRow(["Name:", invoice.billToParty?.name]);
      worksheet.addRow(["Address:", invoice.billToParty?.address]);
      worksheet.addRow(["GSTIN:", invoice.billToParty?.gstin]);
      worksheet.addRow(["State:", invoice.billToParty?.state, "Code:", invoice.billToParty?.code]);
      worksheet.addRow([]);
      
      const headerRow = worksheet.addRow(["Sl. No.", "Product Description", "HSN/SAC NO", "UNIT", "Qty", "Rate", "Amount"]);
      headerRow.font = { bold: true };

      // Items Data
      (invoice.items || []).forEach(item => {
        worksheet.addRow([
          item.slNo,
          item.description,
          item.hsnSac,
          item.unit,
          item.qty,
          item.rate,
          item.amount
        ]);
      });

      // Footer Data
      worksheet.addRow([]);
      worksheet.addRow(["", "", "", "", "Tempo Charge:", invoice.tempoCharge]);
      worksheet.addRow(["", "", "Total Qty:", invoice.totals?.qty, "", ""]);
      worksheet.addRow(["Total Invoice Amount in Words:", invoice.totals?.amountInWords, "", "", "Total Amount before Tax:", invoice.totals?.amountBeforeTax]);
      worksheet.addRow(["Bank: State Bank of India (S.B.I)", "", "", "", "Add : CGST 9%:", invoice.totals?.cgst]);
      worksheet.addRow(["Bank A/C No.: 39193739246 | IFSC: SBIN0040879", "", "", "", "Add : SGST 9%:", invoice.totals?.sgst]);
      worksheet.addRow(["", "", "", "", "Total Tax Amount:", invoice.totals?.taxAmount]);
      worksheet.addRow(["", "", "", "", "Total Amount after Tax :", "Rs " + invoice.totals?.amountAfterTax]);

      // Adjust column widths simply
      worksheet.columns.forEach((column) => {
        column.width = 18;
      });

      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `Invoice_${invoice.invoiceNo}.xlsx`);
    } catch (error) {
      console.error("Error creating Excel file:", error);
      alert("Failed to export Excel. Please ensure you have the required dependencies.");
    }
  };

  return (
    <div className="flex h-full gap-6 print:block print:w-full print:m-0 print:p-0">
      {/* Left Panel: Form */}
      <div className="w-1/2 flex flex-col h-full bg-white rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.1)] border border-slate-200 overflow-hidden print:hidden">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase">Invoice Editor</h2>
          <div className="space-x-2 flex">
            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-md text-[13px] font-medium flex items-center space-x-2 hover:bg-blue-700 transition-colors">
              <Save size={16} /> <span>Save</span>
            </button>
            <button onClick={handleExportExcel} className="px-4 py-2 bg-[#217346] text-white rounded-md text-[13px] font-medium flex items-center space-x-2 hover:bg-[#1e6b3f] transition-colors whitespace-nowrap">
              <Download size={16} /> <span>Excel</span>
            </button>
            <button onClick={handlePrint} className="px-4 py-2 bg-transparent border border-slate-200 text-slate-900 rounded-md text-[13px] font-medium flex items-center space-x-2 hover:bg-slate-50 transition-colors whitespace-nowrap">
              <Printer size={16} /> <span>Print PDF</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* AI Section (Only available if Gemini API Key exists but we show it anyway, handled gracefully) */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg">
            <div className="flex items-center space-x-2 text-slate-900 font-medium mb-3 text-[13px]">
              <Sparkles size={16} className="text-blue-500" /> <span>Smart AI Input</span>
            </div>
            <div className="flex space-x-3">
              <input 
                type="text" 
                placeholder="e.g. 5 chairs 500 each and 10 tables at 1000" 
                value={aiText}
                onChange={e => setAiText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAiParse()}
                className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none text-[13px] placeholder-slate-400"
              />
              <button 
                onClick={handleAiParse} 
                disabled={isAiLoading || !aiText.trim()}
                className="px-4 py-2 bg-slate-900 text-white rounded-md hover:bg-slate-800 disabled:opacity-50 text-[13px] font-medium transition-colors whitespace-nowrap"
              >
                {isAiLoading ? 'Parsing...' : 'Add Items'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-widest font-bold text-slate-500 mb-1">Invoice No</label>
              <input type="text" value={invoice.invoiceNo} onChange={e => updateField('invoiceNo', e.target.value)} className="w-full border border-slate-200 rounded-md py-2 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-widest font-bold text-slate-500 mb-1">Date</label>
              <input type="date" value={invoice.invoiceDate} onChange={e => updateField('invoiceDate', e.target.value)} className="w-full border border-slate-200 rounded-md py-2 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold tracking-tight text-slate-900 uppercase mb-4 pb-2 border-b border-slate-200">Bill To</h3>
            <div className="grid grid-cols-2 gap-4">
               <div className="col-span-2">
                <label className="block text-[11px] uppercase tracking-widest font-bold text-slate-500 mb-1">Company Name</label>
                <input type="text" value={invoice.billToParty?.name} onChange={e => updateBillTo('name', e.target.value)} className="w-full border border-slate-200 rounded-md py-2 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] uppercase tracking-widest font-bold text-slate-500 mb-1">Address</label>
                <textarea value={invoice.billToParty?.address} onChange={e => updateBillTo('address', e.target.value)} className="w-full border border-slate-200 rounded-md py-2 px-3 text-[13px] h-20 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-widest font-bold text-slate-500 mb-1">GSTIN</label>
                <input type="text" value={invoice.billToParty?.gstin} onChange={e => updateBillTo('gstin', e.target.value)} className="w-full border border-slate-200 rounded-md py-2 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-widest font-bold text-slate-500 mb-1">State / Code</label>
                <div className="flex space-x-2">
                   <input type="text" value={invoice.billToParty?.state} onChange={e => updateBillTo('state', e.target.value)} className="w-2/3 border border-slate-200 rounded-md py-2 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                   <input type="text" value={invoice.billToParty?.code} onChange={e => updateBillTo('code', e.target.value)} className="w-1/3 border border-slate-200 rounded-md py-2 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                </div>
              </div>
            </div>
          </div>

          <div>
             <h3 className="text-sm font-bold tracking-tight text-slate-900 uppercase mb-4 pb-2 border-b border-slate-200">Transport Info</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-[11px] uppercase tracking-widest font-bold text-slate-500 mb-1">Transport Mode</label>
                   <input type="text" value={invoice.transportMode} onChange={e => updateField('transportMode', e.target.value)} className="w-full border border-slate-200 rounded-md py-2 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                   <label className="block text-[11px] uppercase tracking-widest font-bold text-slate-500 mb-1">Vehicle No</label>
                   <input type="text" value={invoice.vehicleNo} onChange={e => updateField('vehicleNo', e.target.value)} className="w-full border border-slate-200 rounded-md py-2 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                   <label className="block text-[11px] uppercase tracking-widest font-bold text-slate-500 mb-1">E-way No</label>
                   <input type="text" value={invoice.eWayNo} onChange={e => updateField('eWayNo', e.target.value)} className="w-full border border-slate-200 rounded-md py-2 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                   <label className="block text-[11px] uppercase tracking-widest font-bold text-slate-500 mb-1">Vendor Code</label>
                   <input type="text" value={invoice.vendorCode} onChange={e => updateField('vendorCode', e.target.value)} className="w-full border border-slate-200 rounded-md py-2 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                </div>
              </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-200">
              <h3 className="text-sm font-bold tracking-tight text-slate-900 uppercase">Items</h3>
              <button onClick={addItem} className="text-blue-600 hover:text-blue-700 text-[13px] font-bold flex items-center space-x-1">
                <Plus size={16} /> <span>Add Row</span>
              </button>
            </div>
            
            <div className="space-y-3">
              {invoice.items?.map((item, idx) => (
                <div key={idx} className="flex space-x-2 items-start bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div className="flex-1">
                     <input type="text" placeholder="Description" value={item.description} onChange={e => updateItem(idx, 'description', e.target.value)} className="w-full border border-slate-200 rounded-md py-1.5 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none mb-2" list="item-suggestions" />
                     <div className="flex space-x-2">
                        <input type="text" placeholder="HSN" value={item.hsnSac} onChange={e => updateItem(idx, 'hsnSac', e.target.value)} className="w-20 border border-slate-200 rounded-md py-1.5 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                        <input type="text" placeholder="Unit" value={item.unit} onChange={e => updateItem(idx, 'unit', e.target.value)} className="w-16 border border-slate-200 rounded-md py-1.5 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                        <input type="number" placeholder="Qty" value={item.qty} onChange={e => updateItem(idx, 'qty', Number(e.target.value))} className="w-20 border border-slate-200 rounded-md py-1.5 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                        <input type="number" placeholder="Rate" value={item.rate} onChange={e => updateItem(idx, 'rate', Number(e.target.value))} className="w-28 border border-slate-200 rounded-md py-1.5 px-3 text-[13px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                        <div className="flex-1 flex justify-end items-center text-sm font-semibold text-slate-900 pr-2">₹{(item.qty * item.rate).toLocaleString(undefined, {minimumFractionDigits:2})}</div>
                     </div>
                  </div>
                  <button onClick={() => removeItem(idx)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>

            <datalist id="item-suggestions">
              {PREDEFINED_ITEMS.map((pi, idx) => (
                <option key={idx} value={pi.description} />
              ))}
            </datalist>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg flex items-center justify-between mb-8">
             <label className="text-[13px] font-bold text-slate-900 uppercase tracking-tight">Tempo Charge (₹):</label>
             <input type="number" value={invoice.tempoCharge} onChange={e => handleItemsChange(invoice.items || [], Number(e.target.value))} className="border border-slate-200 rounded-md py-2 px-3 w-32 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-[13px]" />
          </div>
        </div>
      </div>

      {/* Right Panel: Live Preview */}
      <div className="w-1/2 h-full overflow-y-auto bg-gray-200 border border-t border-gray-300 shadow-inner rounded p-4 relative print:w-full print:border-none print:p-0 print:m-0 print:bg-white print:overflow-visible print:h-auto">
         <div className="flex justify-end mb-4 print:hidden">
            <label className="cursor-pointer bg-white border border-slate-300 px-3 py-1.5 rounded-md text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-2">
              <Sparkles size={16} className="text-blue-500" />
              Upload Logo
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      if (event.target?.result) {
                        const saved = localStorage.getItem('custom_invoice_logo');
                        let state = { x: 0, y: 0, width: 200, height: 60 };
                        if (saved) {
                          try { state = { ...state, ...JSON.parse(saved) }; } catch (err) {}
                        }
                        const newState = { ...state, image: event.target.result as string };
                        localStorage.setItem('custom_invoice_logo', JSON.stringify(newState));
                        window.dispatchEvent(new CustomEvent('logo-updated', { detail: newState }));
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                }} 
              />
            </label>
         </div>
         <div className="bg-white mx-auto shadow-md transform scale-90 origin-top print:transform-none print:shadow-none" style={{ width: '210mm', minHeight: '297mm' }}>
             <InvoicePreview ref={printRef} invoice={invoice as Invoice} />
         </div>
      </div>

      {/* Hidden print payload, we don't strictly need it if we hide the rest of the UI during print using the `print:hidden` classes. */}
    </div>
  );
}
