import React, { useState, useEffect } from 'react';
import { MenuItem, CartItem, Bill, RestaurantSettings } from '../types';
import { StorageService } from '../services/storage';
import { BluetoothService } from '../services/bluetooth';
import { Search, ShoppingCart, Trash2, Printer, ArrowLeft, ChevronRight, Plus, Minus, CheckCircle, Share2, History, X } from 'lucide-react';
import { BillPreview } from './BillPreview';

export const Billing: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [currentBill, setCurrentBill] = useState<Bill | null>(null);
  
  // Mobile specific state
  const [showMobileCart, setShowMobileCart] = useState(false);

  useEffect(() => {
    setMenuItems(StorageService.getMenu());
    setSettings(StorageService.getSettings());
  }, []);

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((i) => i.id !== itemId));
    if (cart.length <= 1) {
        setShowMobileCart(false);
    }
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart((prev) => {
      return prev.map((item) => {
        if (item.id === itemId) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };

  const filteredMenu = menuItems.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateTotal = () => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = settings?.gstEnabled ? (subtotal * settings.gstRate) / 100 : 0;
    return { subtotal, tax, total: subtotal + tax };
  };

  const handleGenerateBill = () => {
    if (cart.length === 0) return;
    // Settings might be null on first load, use default if so
    const safeSettings = settings || StorageService.getSettings();
    if(!settings) setSettings(safeSettings);

    const { subtotal, tax, total } = calculateTotal();
    const newBill: Bill = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      items: [...cart],
      subtotal,
      tax,
      total,
      customerName,
    };

    setCurrentBill(newBill);
    setShowPreview(true);
  };

  const handleReprintLastBill = () => {
      const bills = StorageService.getBills();
      if (bills.length > 0) {
          const lastBill = bills[bills.length - 1];
          // Ensure settings are loaded
          const safeSettings = settings || StorageService.getSettings();
          if(!settings) setSettings(safeSettings);
          
          setCurrentBill(lastBill);
          setShowPreview(true);
      } else {
          alert("No previous bills found.");
      }
  };

  const getReceiptText = () => {
      if (!currentBill || !settings) return '';
      let text = `${settings.name}\n${settings.address}\n\n`;
      text += `Bill #: ${currentBill.id.slice(-6)}\n`;
      text += `Date: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n`;
      if(currentBill.customerName) text += `Customer: ${currentBill.customerName}\n`;
      text += `--------------------------------\n`;
      currentBill.items.forEach(item => {
          text += `${item.name} x${item.quantity} - ${(item.price * item.quantity).toFixed(2)}\n`;
      });
      text += `--------------------------------\n`;
      text += `Total: ${currentBill.total.toFixed(2)}\n`;
      text += `\nThank you for visiting!`;
      return text;
  };

  const handleShare = async () => {
      if (!currentBill) return;
      const text = getReceiptText();
      if (navigator.share) {
          try {
              await navigator.share({
                  title: `Bill ${currentBill.id.slice(-6)}`,
                  text: text,
              });
              // Do not finish billing here, let user choose to print or close
          } catch (e) {
              console.log('Share dismissed');
          }
      } else {
          navigator.clipboard.writeText(text);
          alert('Receipt copied to clipboard! You can paste it in WhatsApp.');
      }
  };

  const confirmAndPrint = async () => {
    if (currentBill) {
        // Only add if it's a new bill (check if ID exists in storage to avoid duplicates on reprint)
        const existingBills = StorageService.getBills();
        const isDuplicate = existingBills.some(b => b.id === currentBill.id);
        
        if (!isDuplicate) {
            StorageService.addBill(currentBill);
        }
        
        // 1. Simulation Mode
        if (settings?.testPrinterEnabled) {
            alert("Bill saved! (Simulation Mode: No print command sent)");
            finishBilling();
            return;
        }

        // 2. Bluetooth Print
        const btDevice = BluetoothService.getDevice();
        if (btDevice) {
            try {
                const receiptText = getReceiptText();
                await BluetoothService.printData(receiptText);
                finishBilling();
            } catch (error) {
                alert('Bluetooth print failed. Trying standard print...');
                window.print();
                finishBilling();
            }
        } else {
             // 3. Browser Print Fallback
             setTimeout(() => {
                window.print();
                finishBilling();
           }, 100);
        }
    }
  };

  const finishBilling = () => {
        setCart([]);
        setCustomerName('');
        setShowPreview(false);
        setShowMobileCart(false);
  };

  return (
    <div className="flex flex-col lg:flex-row h-full relative">
      {/* Left: Menu */}
      <div className={`flex-1 p-4 bg-gray-50 h-full ${showMobileCart ? 'hidden lg:block' : 'block'}`}>
        <div className="flex justify-between items-center mb-4">
             <div className="relative flex-1 mr-4">
                <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                    type="text"
                    placeholder="Search menu..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 outline-none transition"
                />
            </div>
            <button 
                onClick={handleReprintLastBill}
                className="bg-white p-3 rounded-xl border border-gray-200 text-gray-600 shadow-sm hover:bg-gray-100 whitespace-nowrap"
                title="Reprint Last Bill"
            >
                <History size={20} />
            </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 pb-32">
          {filteredMenu.map((item) => (
            <div
              key={item.id}
              onClick={() => addToCart(item)}
              className="bg-white p-3 md:p-4 rounded-xl shadow-sm border border-gray-200 cursor-pointer hover:shadow-md hover:border-blue-300 transition flex flex-col items-center text-center active:scale-95 duration-100"
            >
              <div className="h-12 w-12 md:h-16 md:w-16 bg-blue-50 rounded-full mb-3 flex items-center justify-center text-lg md:text-xl font-bold text-blue-500">
                 {item.name.charAt(0)}
              </div>
              <h3 className="font-semibold text-gray-800 text-sm md:text-base line-clamp-2 leading-tight h-10 flex items-center justify-center">{item.name}</h3>
              <p className="text-gray-400 text-xs mt-1 mb-1">{item.category}</p>
              <div className="mt-auto bg-green-50 text-green-700 font-bold px-3 py-1 rounded-full text-sm">
                ₹{item.price.toFixed(2)}
              </div>
            </div>
          ))}
          {filteredMenu.length === 0 && (
              <div className="col-span-full text-center text-gray-400 py-10 flex flex-col items-center">
                  <div className="bg-gray-200 p-4 rounded-full mb-3">
                    <Search size={24} className="text-gray-500"/>
                  </div>
                  No items found. Add items in Menu tab.
              </div>
          )}
        </div>
        
        {/* Mobile Floating Cart Button */}
        {!showMobileCart && cart.length > 0 && (
             <button
                onClick={() => setShowMobileCart(true)}
                className="lg:hidden fixed bottom-24 right-4 left-4 bg-gray-900 text-white p-4 rounded-2xl shadow-xl flex justify-between items-center z-30 animate-in fade-in slide-in-from-bottom-4 duration-300"
            >
                <div className="flex items-center gap-3">
                    <div className="bg-blue-500 px-2.5 py-1 rounded-full text-xs font-bold text-white min-w-[24px] text-center">
                        {cart.reduce((a,c)=>a+c.quantity,0)}
                    </div>
                    <span className="text-sm font-medium opacity-90">View Order</span>
                </div>
                <div className="flex items-center gap-2 font-bold text-lg">
                    <span>₹{calculateTotal().total.toFixed(2)}</span>
                    <ChevronRight size={20} className="text-gray-400"/>
                </div>
            </button>
        )}
      </div>

      {/* Right: Cart (Mobile: Full screen overlay) */}
      <div className={`w-full lg:w-96 bg-white border-l border-gray-200 flex flex-col h-full 
          ${showMobileCart ? 'fixed inset-0 z-50 animate-in slide-in-from-right duration-200' : 'hidden lg:flex'}`}>
        
        <div className="p-4 border-b border-gray-200 bg-white flex items-center gap-3 shadow-sm z-10">
          <button 
            onClick={() => setShowMobileCart(false)} 
            className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full active:bg-gray-200 transition"
          >
            <ArrowLeft size={24} />
          </button>
          
          <div className="flex-1">
             <h2 className="text-lg font-bold flex items-center gap-2 text-gray-800">
                <ShoppingCart size={20} className="text-blue-600" /> Current Order
             </h2>
          </div>
          
           {cart.length > 0 && (
             <button onClick={() => {if(confirm('Clear cart?')) setCart([])}} className="lg:hidden text-red-500 text-xs font-medium px-2 py-1 bg-red-50 rounded">
                Clear
             </button>
           )}
        </div>

        <div className="p-4 bg-gray-50 border-b">
           <input 
            type="text" 
            placeholder="Customer Name / Table No."
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full p-3 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none transition"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white pb-32 lg:pb-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                <div className="bg-gray-50 p-6 rounded-full">
                    <ShoppingCart size={48} className="text-gray-300" />
                </div>
                <p>Cart is empty</p>
                <button 
                    onClick={() => setShowMobileCart(false)} 
                    className="px-6 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium lg:hidden"
                >
                    Add Items
                </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800">{item.name}</h4>
                  <div className="text-xs text-gray-500 font-medium">₹{item.price.toFixed(2)}</div>
                </div>
                
                <div className="flex items-center gap-3">
                    <div className="flex items-center bg-gray-100 rounded-lg p-1">
                    <button 
                        onClick={() => updateQuantity(item.id, -1)} 
                        className="w-8 h-8 flex items-center justify-center bg-white rounded-md shadow-sm text-gray-600 active:scale-90 transition"
                    >
                        <Minus size={14} />
                    </button>
                    <span className="text-sm font-bold w-8 text-center">{item.quantity}</span>
                    <button 
                        onClick={() => updateQuantity(item.id, 1)} 
                        className="w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-md shadow-sm active:scale-90 transition"
                    >
                        <Plus size={14} />
                    </button>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 p-2">
                        <Trash2 size={18} />
                    </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-gray-200 bg-white shadow-[0_-4px_15px_rgba(0,0,0,0.05)] z-10 pb-safe">
          {settings && (
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{calculateTotal().subtotal.toFixed(2)}</span>
                </div>
                {settings.gstEnabled && (
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>GST ({settings.gstRate}%)</span>
                        <span>₹{calculateTotal().tax.toFixed(2)}</span>
                    </div>
                )}
                <div className="flex justify-between text-xl font-bold pt-2 border-t border-dashed border-gray-200 text-gray-900">
                    <span>Total</span>
                    <span>₹{calculateTotal().total.toFixed(2)}</span>
                </div>
              </div>
          )}
          <button
            onClick={handleGenerateBill}
            disabled={cart.length === 0}
            className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed transition shadow-lg shadow-blue-200 flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            Checkout & Print
          </button>
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && currentBill && settings && (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-end sm:items-center justify-center sm:p-4 backdrop-blur-sm">
            <div className="bg-white rounded-t-2xl sm:rounded-xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col h-[90vh] sm:h-auto sm:max-h-[85vh] animate-in slide-in-from-bottom duration-300">
                <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-lg text-gray-800">Confirm Bill</h3>
                    <button onClick={() => setShowPreview(false)} className="bg-gray-200 p-2 rounded-full text-gray-600 hover:bg-gray-300 transition">
                        <X size={20} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 bg-gray-100 flex justify-center">
                    {/* Shadow wrapper for the preview paper effect */}
                    <div className="shadow-xl w-full">
                        <BillPreview bill={currentBill} settings={settings} />
                    </div>
                </div>
                <div className="p-4 border-t bg-white pb-8 sm:pb-4 flex flex-col gap-3">
                    <div className="flex gap-3">
                        <button
                            onClick={handleShare}
                            className="flex-1 bg-indigo-600 text-white py-3 rounded-xl flex items-center justify-center gap-2 font-bold shadow-indigo-200 shadow-md active:scale-95 transition"
                        >
                            <Share2 size={18} /> Share
                        </button>
                        <button 
                            onClick={confirmAndPrint}
                            className={`flex-[2] text-white py-3 rounded-xl flex items-center justify-center gap-2 font-bold shadow-md transition active:scale-[0.98] ${
                                settings.testPrinterEnabled 
                                ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-200' 
                                : 'bg-green-600 hover:bg-green-700 shadow-green-200'
                            }`}
                        >
                            {settings.testPrinterEnabled ? <CheckCircle size={20} /> : <Printer size={20} />}
                            {settings.testPrinterEnabled ? 'Save Only' : 'Print Bill'}
                        </button>
                    </div>
                    {settings.testPrinterEnabled && (
                        <p className="text-center text-xs text-gray-400">Simulation Mode Active</p>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};