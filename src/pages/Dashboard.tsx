import { useInvoices } from '../db/api';
import { Link } from 'react-router-dom';
import { FilePlus, TrendingUp, Users, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const invoices = useInvoices();
  
  if (!invoices) return <div className="animate-pulse">Loading...</div>;

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totals.amountAfterTax, 0);
  const thisMonthInvoices = invoices.filter(inv => {
    const invDate = new Date(inv.invoiceDate);
    const now = new Date();
    return invDate.getMonth() === now.getMonth() && invDate.getFullYear() === now.getFullYear();
  });
  const thisMonthRevenue = thisMonthInvoices.reduce((sum, inv) => sum + inv.totals.amountAfterTax, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.1)] border border-slate-200 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><DollarSign size={20} /></div>
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-1">Total Revenue</p>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">₹{totalRevenue.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.1)] border border-slate-200 flex items-center space-x-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-lg"><TrendingUp size={20} /></div>
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-1">This Month</p>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">₹{thisMonthRevenue.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.1)] border border-slate-200 flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg"><FilePlus size={20} /></div>
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-1">Total Invoices</p>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">{invoices.length}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.1)] border border-slate-200">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase">Recent Invoices</h2>
          <Link to="/invoices/new" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-[13px] font-medium flex items-center space-x-2 transition-colors">
            <FilePlus size={16} />
            <span>New Invoice</span>
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="bg-slate-50 text-left px-4 py-3 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">Invoice No</th>
                <th className="bg-slate-50 text-left px-4 py-3 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">Date</th>
                <th className="bg-slate-50 text-left px-4 py-3 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">Customer</th>
                <th className="bg-slate-50 text-right px-4 py-3 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoices.slice(0, 5).map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-200 last:border-b-0">
                  <td className="px-4 py-3 font-medium text-blue-600 text-[13px]">
                    <Link to={`/invoices/${inv.id}`}>{inv.invoiceNo}</Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-[13px]">{format(new Date(inv.invoiceDate), 'dd MMM yyyy')}</td>
                  <td className="px-4 py-3 text-slate-900 font-medium text-[13px]">{inv.billToParty.name}</td>
                  <td className="px-4 py-3 text-right font-medium text-slate-900 text-[13px]">₹{inv.totals.amountAfterTax.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500 text-[13px]">No invoices yet. Create your first one!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
