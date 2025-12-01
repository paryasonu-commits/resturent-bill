import React, { useState, useEffect } from 'react';
import { Bill, RestaurantSettings } from '../types';
import { StorageService } from '../services/storage';
import { FileText, X } from 'lucide-react';
import { BillPreview } from './BillPreview';

export const SalesReport: React.FC = () => {
  const [bills, setBills] = useState<Bill[]>([]);
  const [filteredBills, setFilteredBills] = useState<Bill[]>([]);
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  
  // Date Filters (Default to Today)
  const today = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);

  // Selected bill for modal
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  useEffect(() => {
    setBills(StorageService.getBills());
    setSettings(StorageService.getSettings());
  }, []);

  useEffect(() => {
    if (bills.length === 0) return;
    
    // Filter bills (Inclusive range)
    const filtered = bills.filter((bill) => {
      const billDate = bill.date.split('T')[0];
      return billDate >= startDate && billDate <= endDate;
    });
    setFilteredBills(filtered);
  }, [startDate, endDate, bills]);

  const totalRevenue = filteredBills.reduce((sum, bill) => sum + bill.total, 0);

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto pb-20 md:pb-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Sales Report</h2>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6 border border-gray-200 flex flex-wrap gap-4 items-end">
        <div className="w-full sm:w-auto">
          <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full sm:w-auto border border-gray-300 rounded-md p-2"
          />
        </div>
        <div className="w-full sm:w-auto">
          <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full sm:w-auto border border-gray-300 rounded-md p-2"
          />
        </div>
        <div className="w-full sm:ml-auto sm:w-auto bg-blue-50 px-4 py-2 rounded-lg border border-blue-100 flex justify-between sm:block items-center">
           <span className="text-sm text-blue-600 font-medium mr-2">Total Revenue</span>
           <div className="text-xl font-bold text-blue-800">₹{totalRevenue.toFixed(2)}</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
                <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bill ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">View</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {filteredBills.length > 0 ? (
                    filteredBills.map((bill) => (
                    <tr key={bill.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedBill(bill)}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600">#{bill.id.slice(-6)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(bill.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-medium">
                        {bill.customerName || 'Walk-in'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {bill.items.length}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-green-600">
                        ₹{bill.total.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                        <button 
                            onClick={(e) => { e.stopPropagation(); setSelectedBill(bill); }}
                            className="text-blue-600 hover:text-blue-900 bg-blue-50 p-2 rounded-full"
                        >
                            <FileText size={16} />
                        </button>
                        </td>
                    </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan={6} className="px-6 py-10 text-center text-gray-500">
                            No sales found for the selected period.
                        </td>
                    </tr>
                )}
            </tbody>
            </table>
        </div>
      </div>

      {/* Modal */}
      {selectedBill && settings && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="font-bold text-lg">Bill Details</h3>
              <button onClick={() => setSelectedBill(null)} className="text-gray-500 hover:text-gray-800">
                <X size={24} />
              </button>
            </div>
            <div className="p-4 bg-gray-100 flex-grow">
               <div className="shadow-lg">
                 <BillPreview bill={selectedBill} settings={settings} />
               </div>
            </div>
             <div className="p-4 border-t bg-white">
                <button 
                  onClick={() => window.print()}
                  className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700"
                >
                  Print Bill
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};