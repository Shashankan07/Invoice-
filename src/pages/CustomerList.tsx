import { useCustomers, api, Customer } from '../db/api';
import { useEffect } from 'react';
import { Trash2 } from 'lucide-react';

export default function CustomerList() {
  const customers = useCustomers();

  useEffect(() => {
    // Bootstrap existing customers from invoices if table is empty
    async function bootstrapCustomers() {
      const existingCustomers = await api.getCustomers();
      if (existingCustomers.length === 0) {
        const invoices = await api.getInvoices();
        const customerMap = new Map();
        for (const inv of invoices) {
          if (inv.billToParty?.name) {
            customerMap.set(inv.billToParty.name, inv.billToParty);
          }
        }
        const toAdd = Array.from(customerMap.values()).map(c => ({
          name: c.name,
          address: c.address,
          gstin: c.gstin,
          state: c.state,
          stateCode: c.code
        }));
        if (toAdd.length > 0) {
          for (const cust of toAdd) {
            await api.addCustomer(cust);
          }
        }
      }
    }
    bootstrapCustomers();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      await api.deleteCustomer(id);
    }
  };

  if (!customers) return <div className="animate-pulse">Loading...</div>;

  return (
    <div className="bg-white rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.1)] border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-200 bg-slate-50/50">
        <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase">Customers Directory</h2>
        <p className="text-[13px] text-slate-500 mt-1">Manage your saved customers.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="bg-slate-50 text-left px-4 py-3 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">Name</th>
              <th className="bg-slate-50 text-left px-4 py-3 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">Address</th>
              <th className="bg-slate-50 text-left px-4 py-3 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">GSTIN</th>
              <th className="bg-slate-50 text-left px-4 py-3 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200">State</th>
              <th className="bg-slate-50 text-right px-4 py-3 text-[11px] uppercase tracking-[0.05em] text-slate-500 border-b-2 border-slate-200 w-16">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c: Customer) => (
              <tr key={c.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-200 last:border-b-0">
                <td className="px-4 py-3 font-medium text-slate-900 text-[13px]">{c.name}</td>
                <td className="px-4 py-3 text-slate-600 text-[13px]">{c.address}</td>
                <td className="px-4 py-3 text-slate-500 text-[13px] font-mono">{c.gstin}</td>
                <td className="px-4 py-3 text-slate-600 text-[13px]">{c.state} ({c.stateCode})</td>
                <td className="px-4 py-3 text-right">
                  <button 
                    onClick={() => handleDelete(c.id!)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    title="Delete Customer"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500 text-[13px]">No customers yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
