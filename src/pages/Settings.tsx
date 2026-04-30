import { Download, HardDrive, Smartphone, Printer } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '../db/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useAuth } from '../AuthContext';

export default function Settings() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const { signOut } = useAuth();

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      alert("App can't be installed right now. It might already be installed or your browser doesn't support it. Please use the 'Open in New Tab' feature in the sidebar if you are in preview.");
    }
  };

  const handleExportData = async () => {
    const invoices = await api.getInvoices();
    
    // Create a generic PDF summary of invoices
    const doc = new jsPDF();
    doc.text("Smart Engineering Works - Data Export", 14, 15);
    doc.setFontSize(10);
    doc.text(`Total Invoices: ${invoices.length}`, 14, 22);

    const tableData = invoices.map(inv => [
      inv.invoiceNo,
      inv.invoiceDate,
      inv.billToParty?.name || 'N/A',
      `Rs. ${inv.totals?.amountAfterTax?.toFixed(2) || '0.00'}`
    ]);

    autoTable(doc, {
      startY: 30,
      head: [['Invoice No', 'Date', 'Customer', 'Total Amount']],
      body: tableData,
    });

    doc.save("SmartFinance_Export.pdf");
  };

  const handleDriveBackup = () => {
    // This is a placeholder since Google Drive requires OAuth & API setup
    alert("Connecting to Google Drive...\n(This is a placeholder for the Google Drive integration)");
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-6">
      
      <div className="space-y-4">
        {/* Install App Card */}
        <div className="bg-[#0f1115] border border-[#1e2329] rounded-2xl p-6 flex items-center justify-between">
          <div>
            <h3 className="text-[17px] font-bold text-white mb-1.5 tracking-tight">Install App</h3>
            <p className="text-[#848c96] text-[15px]">Install Smart Engineering Works on your device for fast invoice creation and offline access.</p>
          </div>
          <button 
            onClick={handleInstallClick}
            className="flex items-center space-x-2 px-6 py-2.5 bg-[#001f1a] border border-[#003d33] text-[#00e3a6] rounded-xl text-sm font-semibold hover:bg-[#002b24] transition-colors"
          >
            <Smartphone size={18} />
            <span>Install</span>
          </button>
        </div>

        {/* Export Data Card */}
        <div className="bg-[#0f1115] border border-[#1e2329] rounded-2xl p-6 flex items-center justify-between">
          <div>
            <h3 className="text-[17px] font-bold text-white mb-1.5 tracking-tight">Export Your Data</h3>
            <p className="text-[#848c96] text-[15px]">Download a summary report of your invoices.</p>
          </div>
          <button 
            onClick={handleExportData}
            className="flex items-center space-x-2 px-6 py-2.5 bg-[#002114] border border-[#004027] text-[#1fd675] rounded-xl text-sm font-semibold hover:bg-[#002e1c] transition-colors"
          >
            <Printer size={18} />
            <span>Print PDF</span>
          </button>
        </div>

        {/* Save to Drive Card */}
        <div className="bg-[#0f1115] border border-[#1e2329] rounded-2xl p-6 flex items-center justify-between">
          <div>
             <h3 className="text-[17px] font-bold text-white mb-1.5 tracking-tight">Sign Out</h3>
            <p className="text-[#848c96] text-[15px]">Sign out of your account on this device.</p>
          </div>
          <button 
            onClick={signOut}
             className="flex items-center space-x-2 px-6 py-2.5 bg-red-950 border border-red-900 text-red-400 rounded-xl text-sm font-semibold hover:bg-red-900 transition-colors"
          >
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
