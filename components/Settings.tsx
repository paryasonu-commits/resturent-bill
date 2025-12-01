import React, { useState, useRef, useEffect } from 'react';
import { RestaurantSettings } from '../types';
import { StorageService } from '../services/storage';
import { BluetoothService } from '../services/bluetooth';
import { Save, Upload, Download, Printer, Check, Smartphone, AlertTriangle, Share2, Copy, Globe, Lock, Search, PlusCircle } from 'lucide-react';

interface SettingsProps {
  settings: RestaurantSettings;
  onSave: (newSettings: RestaurantSettings) => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
  const [formData, setFormData] = useState<RestaurantSettings>(settings);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [printerName, setPrinterName] = useState<string | null>(null);
  const [isBluetoothSupported, setIsBluetoothSupported] = useState(true);
  const [isSecure, setIsSecure] = useState(true);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
      setIsBluetoothSupported(BluetoothService.isSupported());
      setIsSecure(window.isSecureContext);
      
      const device = BluetoothService.getDevice();
      if (device) {
          setPrinterName(device.name || 'Unknown Device');
      } else {
         // Try to get from local storage if we saved a name purely for UI
         const savedName = localStorage.getItem('restobill_last_printer_name');
         if(savedName) setPrinterName(`${savedName} (Not Connected)`);
      }

      // Check if sharing is supported (Mobile)
      try {
        setCanShare(!!navigator.share);
      } catch (e) {
        setCanShare(false);
      }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSave = () => {
    StorageService.saveSettings(formData);
    onSave(formData);
    alert('Settings saved successfully!');
  };

  const handleDownload = () => {
    const success = StorageService.createBackup();
    if (!success) {
        alert("Download failed. Try 'Save to Phone' or 'Copy Text'.");
    }
  };

  const handleShareBackup = async () => {
      const success = await StorageService.shareBackup();
      if (!success) {
          handleDownload();
      }
  };

  const handleCopyBackup = async () => {
      const success = await StorageService.copyBackupToClipboard();
      if (success) {
          alert("Backup data copied to clipboard! Paste it into a secure note.");
      } else {
          alert("Failed to copy.");
      }
  };

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        await StorageService.restoreBackup(file);
        alert('Data restored successfully! The page will reload.');
        window.location.reload();
      } catch (error) {
        alert('Failed to restore backup: ' + error);
      }
    }
  };

  const handleConnectPrinter = async () => {
    if (!BluetoothService.isSupported()) {
      if (!window.isSecureContext) {
          alert("Bluetooth requires a secure connection (HTTPS). Please host this app on a secure server.");
      } else {
          alert('Web Bluetooth is not supported in this browser. Please use Chrome on Android.');
      }
      return;
    }
    try {
        const device = await BluetoothService.scanForDevices();
        if (device) {
          await BluetoothService.connect(device);
          setPrinterName(device.name || 'Unknown Device');
          if(device.name) localStorage.setItem('restobill_last_printer_name', device.name);
        }
    } catch (e) {
        alert('Connection failed: ' + e);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-40 md:pb-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">System Settings</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        {/* Restaurant Details */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="bg-blue-100 p-1 rounded text-blue-600">Store Details</span>
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Restaurant Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
              />
            </div>
          </div>
        </div>

        {/* Taxation */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
             <span className="bg-green-100 p-1 rounded text-green-600">Taxation (GST)</span>
          </h3>
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="gstEnabled"
                name="gstEnabled"
                checked={formData.gstEnabled}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="gstEnabled" className="ml-2 block text-sm text-gray-900">
                Enable GST Calculation
              </label>
            </div>
            {formData.gstEnabled && (
              <div>
                <label className="block text-sm font-medium text-gray-700">GST Rate (%)</label>
                <input
                  type="number"
                  name="gstRate"
                  value={formData.gstRate}
                  onChange={handleChange}
                  className="mt-1 block w-24 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                />
              </div>
            )}
          </div>
        </div>

        {/* Hardware */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Printer size={20} /> Printer Management
          </h3>
          <div className="space-y-4">
            {/* Show warning only if Bluetooth is missing AND we are not in simulation mode */}
            {!isBluetoothSupported && !formData.testPrinterEnabled && (
                 <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-2">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <AlertTriangle className="h-5 w-5 text-amber-400" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-amber-700">
                                {!isSecure ? "Connection is not secure (HTTPS). Bluetooth disabled." : "Bluetooth is not supported in this browser."}
                            </p>
                        </div>
                    </div>
                 </div>
            )}
            
            {/* Test Printer Toggle */}
            <div className="flex items-center mb-4 border-b pb-4">
              <input
                type="checkbox"
                id="testPrinterEnabled"
                name="testPrinterEnabled"
                checked={formData.testPrinterEnabled || false}
                onChange={handleChange}
                className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
              />
              <label htmlFor="testPrinterEnabled" className="ml-2 block text-sm text-gray-900 font-medium">
                Enable Simulation Mode (No Printer)
              </label>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleConnectPrinter}
                disabled={!isBluetoothSupported || formData.testPrinterEnabled}
                className={`flex items-center justify-center gap-2 px-6 py-3 text-white rounded-lg transition shadow-sm ${
                    !isBluetoothSupported || formData.testPrinterEnabled
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-purple-600 hover:bg-purple-700'
                }`}
              >
                {printerName && !printerName.includes('Not Connected') ? <Check size={20}/> : <PlusCircle size={20} />}
                <span className="font-semibold">Add Printer (Search via Bluetooth)</span>
              </button>
              
              {/* Connected Status */}
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 flex justify-between items-center">
                  <span className="text-sm text-gray-500">Active Printer:</span>
                  {printerName ? (
                     <span className={`text-sm font-bold flex items-center gap-1 ${printerName.includes('Not Connected') ? 'text-gray-500' : 'text-green-600'}`}>
                        {printerName.includes('Not Connected') ? '' : <Check size={14} />} {printerName}
                     </span>
                  ) : (
                      <span className="text-sm text-gray-400 italic">None selected</span>
                  )}
                  {formData.testPrinterEnabled && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">Simulated</span>
                  )}
              </div>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Smartphone size={20} /> Data Management
          </h3>
          <div className="space-y-4">
            
            {/* PWA / Browser Info */}
            <div className="bg-gray-50 p-3 rounded text-sm text-gray-600 mb-2 border border-gray-100">
                <div className="flex items-center gap-2 mb-1 font-semibold">
                    <Globe size={14} /> Browser Mode
                </div>
                To use as an App: Open Chrome Menu &rarr; "Add to Home Screen".
                <br/>
                {!isSecure && <span className="text-red-500 flex items-center gap-1 mt-1"><Lock size={12}/> Site must be HTTPS for Bluetooth.</span>}
            </div>

            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleDownload}
                    className="flex items-center justify-center gap-2 px-2 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition text-sm"
                  >
                    <Download size={16} /> Download
                  </button>
                  {canShare && (
                      <button
                        onClick={handleShareBackup}
                        className="flex items-center justify-center gap-2 px-2 py-2 bg-teal-600 text-white rounded hover:bg-teal-700 transition text-sm"
                      >
                        <Share2 size={16} /> Save to Phone
                      </button>
                  )}
              </div>
              
              <button
                onClick={handleCopyBackup}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-600 text-white rounded hover:bg-slate-700 transition w-full text-sm"
              >
                <Copy size={16} /> Copy Backup Text (Fail-safe)
              </button>

              <div className="border-t pt-2 mt-2">
                <button
                    onClick={handleRestoreClick}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition w-full"
                >
                    <Upload size={18} /> Restore Data
                </button>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".json"
                className="hidden"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={handleSave}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md font-semibold text-lg"
        >
          <Save size={20} /> Save All Settings
        </button>
      </div>
    </div>
  );
};