import { useInvoices } from '../db/api';
import { Link } from 'react-router-dom';
import { FilePlus, Search, Printer } from 'lucide-react';
import { useState } from 'react';
import { format } from 'date-fns';

export default function InvoiceList() {
  const invoices = useInvoices();
  const [searchTerm, setSearchTerm] = useState('');

  if (!invoices) return <div className="animate-pulse">Loading...</div>;

  const filteredInvoices = invoices.filter(inv => 
    inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) || 
    inv.billToParty.name.toLowerCase().includes(searchTerm.toLowerCase())
  ); // invoices is already reversed by orderBy

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search invoices..." 
            className="pl-9 pr-4 py-2 border border-slate-200 rounded-md w-72 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none text-[13px] bg-slate-50"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <Link to="/invoices/new" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium flex items-center space-x-2 transition-colors text-[13px]">
          <FilePlus size={16} />
          <span>New Invoice</span>
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.1)] border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="bg-slate-50 text-left px-4 py-2 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">Invoice No</th>
                <th className="bg-slate-50 text-left px-4 py-2 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">Date</th>
                <th className="bg-slate-50 text-left px-4 py-2 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">Customer</th>
                <th className="bg-slate-50 text-left px-4 py-2 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">GSTIN</th>
                <th className="bg-slate-50 text-right px-4 py-2 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">Amount</th>
                <th className="bg-slate-50 text-center px-4 py-2 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-3 border-b border-slate-200 font-medium text-blue-600 text-[13px]">
                    <Link to={`/invoices/${inv.id}`}>{inv.invoiceNo}</Link>
                  </td>
                  <td className="px-4 py-3 border-b border-slate-200 text-slate-600 text-[13px]">{format(new Date(inv.invoiceDate), 'dd MMM yyyy')}</td>
                  <td className="px-4 py-3 border-b border-slate-200 text-slate-900 font-medium text-[13px]">{inv.billToParty.name}</td>
                  <td className="px-4 py-3 border-b border-slate-200 text-slate-500 text-[13px] font-mono">{inv.billToParty.gstin}</td>
                  <td className="px-4 py-3 border-b border-slate-200 text-right font-medium text-slate-900 text-[13px]">₹{inv.totals.amountAfterTax.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                  <td className="px-4 py-3 border-b border-slate-200 text-center text-[13px]">
                    <Link to={`/invoices/${inv.id}`} className="text-slate-500 hover:text-blue-600 inline-flex items-center space-x-1">
                      <Printer size={14} />
                      <span>Print</span>
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 text-[13px] border-b border-slate-200">No invoices found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
