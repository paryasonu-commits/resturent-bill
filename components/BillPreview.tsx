import React from 'react';
import { Bill, RestaurantSettings } from '../types';

interface BillPreviewProps {
  bill: Bill;
  settings: RestaurantSettings;
}

export const BillPreview: React.FC<BillPreviewProps> = ({ bill, settings }) => {
  return (
    <div className="bill-preview-container">
      {/* Visual representation for Screen & Print */}
      <div id="printable-area" className="bg-white p-2 mx-auto w-full max-w-[350px] font-mono text-black leading-tight">
        <div className="text-center mb-4 border-b-2 border-dashed border-black pb-3">
          <h1 className="text-2xl font-black uppercase mb-1">{settings.name}</h1>
          <p className="text-sm">{settings.address}</p>
          <p className="text-sm">Tel: {settings.phone}</p>
        </div>

        <div className="mb-4 text-sm font-semibold">
          <div className="flex justify-between">
              <span>Date: {new Date(bill.date).toLocaleDateString()}</span>
              <span>{new Date(bill.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>
          <div className="mt-1">Bill #: {bill.id.slice(-6)}</div>
          {bill.customerName && <div className="mt-1">Customer: {bill.customerName}</div>}
        </div>

        <table className="w-full mb-4 text-sm border-collapse">
          <thead className="border-b-2 border-dashed border-black">
            <tr>
              <th className="text-left py-1 w-1/2">Item</th>
              <th className="text-center py-1 w-1/6">Qty</th>
              <th className="text-right py-1 w-1/3">Price</th>
            </tr>
          </thead>
          <tbody>
            {bill.items.map((item, idx) => (
              <tr key={idx}>
                <td className="py-1 font-bold">{item.name}</td>
                <td className="text-center py-1">{item.quantity}</td>
                <td className="text-right py-1">{(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t-2 border-dashed border-black pt-2 space-y-1 text-sm">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>{bill.subtotal.toFixed(2)}</span>
          </div>
          {settings.gstEnabled && (
            <div className="flex justify-between">
              <span>GST ({settings.gstRate}%):</span>
              <span>{bill.tax.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between font-black text-xl pt-2 border-t-2 border-black mt-2">
            <span>TOTAL:</span>
            <span>₹{bill.total.toFixed(2)}</span>
          </div>
        </div>

        <div className="mt-8 text-center text-sm font-semibold border-t border-dashed border-black pt-4">
          <p>Thank you for visiting!</p>
          <p>***</p>
        </div>
      </div>
      
      <style>{`
        /* Force background white specifically for the modal preview */
        .bill-preview-container {
            background: white;
            color: black;
            width: 100%;
        }
        
        @media print {
          @page {
             margin: 0;
             padding: 0;
          }
          body * {
            visibility: hidden;
            height: 0; 
            overflow: hidden;
          }
          #printable-area, #printable-area * {
            visibility: visible;
            height: auto;
            overflow: visible;
          }
          #printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 10px;
          }
        }
      `}</style>
    </div>
  );
};