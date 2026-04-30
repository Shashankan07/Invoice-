import React, { forwardRef } from 'react';
import { Invoice } from '../db/api';
import { format } from 'date-fns';
import { DraggableLogo } from './DraggableLogo';

interface InvoicePreviewProps {
  invoice: Invoice;
}

export const InvoicePreview = forwardRef<HTMLDivElement, InvoicePreviewProps>(({ invoice }, ref) => {
  const { totals, items, billToParty } = invoice;

  const renderCopy = (copyType: string, isFirst: boolean) => (
    <div className="w-full bg-white print:break-inside-avoid mb-8 border border-black p-1 text-[11px] leading-tight font-sans relative" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Header */}
      <div className="flex mb-1">
        {/* Logo Section */}
        <div className="w-[30%] flex items-center justify-center p-2 bg-white border-t border-l border-b border-black relative overflow-hidden">
          <DraggableLogo isInteractive={isFirst} className="drop-shadow-md z-10" />
        </div>

        {/* Company Info Section */}
        <div className="w-[70%] flex flex-col border-t border-r border-b border-black">
          <div className="bg-[#1e3a5f] text-white font-bold text-lg py-1.5 relative text-center uppercase tracking-wide">
            M/S, SMART ENGINEERING WORKS
            <span className="absolute right-2 top-2 text-[10px] font-normal uppercase">{copyType}</span>
          </div>
          <div className="text-[#000] text-[9.5px] leading-relaxed py-1.5 px-2 bg-[#f0f6ff] text-center flex-1 flex flex-col justify-center">
            <p>Sy No.26/7 & 25, Behind S.B.I Bank, Kachanayakanahalli Village, Bommasandra Indl Area, Bangalore-560099</p>
            <p className="flex justify-center space-x-2 mt-0.5">
              <span>Mob: 9916354055</span>
              <span className="opacity-50">|</span>
              <span>E-mail: smartenng@gmail.com</span>
              <span className="opacity-50">|</span>
              <span>(ISO 9001:2015) Certified</span>
              <span className="opacity-50">|</span>
              <span className="font-bold">GSTIN: 29EUUPS4163N1ZD</span>
            </p>
          </div>
        </div>
      </div>

      <div className="bg-[#1e3a5f] text-white text-center font-bold text-sm py-1 mb-1 border border-black uppercase tracking-widest">
        TAX INVOICE
      </div>

      {/* Invoice Details */}
      <table className="w-full text-[11px] border-collapse border border-black mb-1">
        <tbody>
          <tr>
            <td className="w-[33.3%] border-r border-b border-black p-1"><span className="font-bold">Invoice No :</span> {invoice.invoiceNo}</td>
            <td className="w-[33.3%] border-r border-b border-black p-1"><span className="font-bold">Invoice Date :</span> {invoice.invoiceDate ? format(new Date(invoice.invoiceDate), 'dd-MM-yyyy') : ''}</td>
            <td className="w-[33.3%] border-b border-black p-1"><span className="font-bold">Vendor Code :</span> {invoice.vendorCode}</td>
          </tr>
          <tr>
            <td className="border-r border-b border-black p-1"><span className="font-bold">OUR DC No :</span> {invoice.ourDcNo}</td>
            <td className="border-r border-b border-black p-1"><span className="font-bold">DC Date :</span> {invoice.ourDcDate}</td>
            <td className="border-b border-black p-1"><span className="font-bold">Transport Mode:</span> {invoice.transportMode}</td>
          </tr>
          <tr>
            <td className="border-r border-b border-black p-1"><span className="font-bold">YOUR PO NO:</span> {invoice.yourPoNo}</td>
            <td className="border-r border-b border-black p-1"><span className="font-bold">PO Date :</span> {invoice.yourPoDate}</td>
            <td className="border-b border-black p-1"><span className="font-bold">Vehicle No :</span> {invoice.vehicleNo}</td>
          </tr>
          <tr>
            <td className="border-r border-b border-black p-1"><span className="font-bold">YOUR DC NO:</span> {invoice.yourDcNo}</td>
            <td className="border-r border-b border-black p-1"><span className="font-bold">DC Date :</span> {invoice.yourDcDate}</td>
            <td className="border-b border-black p-1"><span className="font-bold">E-way No :</span> {invoice.eWayNo}</td>
          </tr>
          <tr>
            <td className="border-r border-black p-1"><span className="font-bold">State:</span> {billToParty.state}</td>
            <td className="border-r border-black p-1"><span className="font-bold">Code:</span> {billToParty.code}</td>
            <td className="border-black p-1"></td>
          </tr>
        </tbody>
      </table>

      {/* Bill to Party */}
      <table className="w-full text-[11px] border-collapse border border-black mb-1">
        <tbody>
          <tr>
            <td colSpan={2} className="bg-[#d6e3f2] font-bold text-center border-b border-black p-1">
              Bill to Party
            </td>
          </tr>
          <tr>
            <td className="w-24 font-bold border-r border-b border-black p-1">Name :</td>
            <td className="font-bold border-b border-black p-1">{billToParty.name}</td>
          </tr>
          <tr>
            <td className="w-24 font-bold border-r border-b border-black p-1">Address :</td>
            <td className="border-b border-black p-1">{billToParty.address}</td>
          </tr>
          <tr>
            <td className="w-24 font-bold border-r border-black p-1">GSTIN :</td>
            <td className="border-black p-1">{billToParty.gstin}</td>
          </tr>
        </tbody>
      </table>

      {/* Items Table */}
      <table className="w-full border-collapse border border-black text-center mb-1 text-[11px]">
        <thead>
          <tr className="bg-[#1e3a5f] text-white">
            <th className="border-r border-black font-bold p-1 w-10">Sl. No.</th>
            <th className="border-r border-black font-bold p-1">Product Description</th>
            <th className="border-r border-black font-bold p-1 w-20">HSN/SAC NO</th>
            <th className="border-r border-black font-bold p-1 w-12">UNIT</th>
            <th className="border-r border-black font-bold p-1 w-16">Qty</th>
            <th className="border-r border-black font-bold p-1 w-24">Rate</th>
            <th className="font-bold p-1 w-28">Amount</th>
          </tr>
        </thead>
        <tbody className="bg-white text-black">
          {items.map((item) => (
            <tr key={item.slNo} className="h-6">
              <td className="border-r border-b border-black px-1">{item.slNo}</td>
              <td className="border-r border-b border-black text-left px-1">{item.description}</td>
              <td className="border-r border-b border-black px-1">{item.hsnSac}</td>
              <td className="border-r border-b border-black px-1">{item.unit}</td>
              <td className="border-r border-b border-black text-right px-1">{item.qty}</td>
              <td className="border-r border-b border-black text-right px-1">{item.rate.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
              <td className="border-b border-black text-right px-1">{item.amount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
            </tr>
          ))}
          {/* Fill empty rows */}
          {Array.from({ length: Math.max(0, 10 - items.length) }).map((_, idx) => (
            <tr key={`empty-${idx}`} className="h-6">
              <td className="border-r border-b border-black px-1"></td>
              <td className="border-r border-b border-black px-1"></td>
              <td className="border-r border-b border-black px-1"></td>
              <td className="border-r border-b border-black px-1"></td>
              <td className="border-r border-b border-black px-1"></td>
              <td className="border-r border-b border-black px-1"></td>
              <td className="border-b border-black px-1"></td>
            </tr>
          ))}
          <tr className="h-6">
            <td className="border-r border-b border-black"></td>
            <td className="border-r border-b border-black"></td>
            <td className="border-r border-b border-black"></td>
            <td className="border-r border-b border-black"></td>
            <td className="border-r border-b border-black"></td>
            <td className="border-r border-b border-black bg-[#fff2cc] font-bold px-1 text-center">Tempo Charge</td>
            <td className="border-b border-black bg-[#fff2cc] font-bold text-right px-1">
              {invoice.tempoCharge.toLocaleString('en-IN', {minimumFractionDigits: 2})}
            </td>
          </tr>
          <tr className="h-6">
            <td className="border-r border-black"></td>
            <td className="border-r border-black"></td>
            <td colSpan={2} className="border-r border-black bg-[#d6e3f2] font-bold px-1 text-center">Total Qty</td>
            <td className="border-r border-black bg-[#d6e3f2] font-bold text-center px-1">{totals.qty}</td>
            <td className="border-r border-black"></td>
            <td className=""></td>
          </tr>
        </tbody>
      </table>

      {/* Totals & Tax Section */}
      <table className="w-full text-[11px] border-collapse border border-black text-left mb-0">
        <tbody>
          <tr>
            <td className="font-bold border-r border-b border-black p-1 bg-[#d6e3f2]">Total Invoice Amount in Words :</td>
            <td className="font-bold border-r border-b border-black p-1 bg-[#d6e3f2] w-48">Total Amount before</td>
            <td className="font-bold border-b border-black p-1 bg-[#d6e3f2] w-32 text-right">{totals.amountBeforeTax.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
          </tr>
          <tr>
            <td className="font-bold border-r border-b border-black p-1 bg-[#fff2cc] italic">{totals.amountInWords}</td>
            <td className="font-bold border-r border-b border-black p-1 bg-[#fff2cc] w-48">Add : CGST 9%</td>
            <td className="font-bold border-b border-black p-1 bg-[#fff2cc] w-32 text-right">{totals.cgst.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
          </tr>
          <tr>
            <td className="font-bold border-r border-b border-black p-1 bg-[#d6e3f2]">Bank Name: State Bank of India (S.B.I)</td>
            <td className="font-bold border-r border-b border-black p-1 bg-[#fff2cc] w-48">Add : SGST 9%</td>
            <td className="font-bold border-b border-black p-1 bg-[#fff2cc] w-32 text-right">{totals.sgst.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
          </tr>
          <tr>
            <td className="font-bold border-r border-b border-black p-1 bg-[#d6e3f2]">Bank A/C No.: 39193739246     |   IFSC: SBIN0040879</td>
            <td className="font-bold border-r border-b border-black p-1 bg-[#d6e3f2] w-48">Total Tax Amount</td>
            <td className="font-bold border-b border-black p-1 bg-[#d6e3f2] w-32 text-right">{totals.taxAmount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
          </tr>
          <tr>
            <td className="font-bold border-r border-black p-1 bg-[#1e3a5f]"></td>
            <td className="font-bold border-r border-black p-1 bg-[#1e3a5f] text-white w-48 text-right">Total Amount after Tax :</td>
            <td className="font-bold border-black p-1 bg-[#1e3a5f] text-white w-32 text-right">₹ {totals.amountAfterTax.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
          </tr>
        </tbody>
      </table>

      {/* Signature & Footer */}
      <table className="w-full text-[11px] border-collapse border-b border-l border-r border-black mt-0">
        <tbody>
          <tr>
            <td className="w-1/2 p-1 border-r border-black text-center h-16 align-bottom italic text-slate-600">
              Customer Seal And Signature
            </td>
            <td className="w-1/2 p-2 text-center flex flex-col justify-between h-16">
              <div className="font-bold">For Smart Engineering Works</div>
              <div className="mt-auto italic text-slate-600">Authorised Signatory</div>
            </td>
          </tr>
        </tbody>
      </table>
      <div className="text-center text-[9px] mt-1 text-slate-500 italic">This is a Computer Generated Invoice</div>
    </div>
  );

  return (
    <div ref={ref} className="bg-white">
      {renderCopy("ORIGINAL", true)}
      <div className="print:block page-break-after-always"></div>
      {renderCopy("DUPLICATE", false)}
      <div className="print:block page-break-after-always"></div>
      {renderCopy("TRIPLICATE", false)}
    </div>
  );
});
