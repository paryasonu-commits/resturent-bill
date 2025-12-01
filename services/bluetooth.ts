import '../types';

// Note: Web Bluetooth is experimental and requires a secure context (HTTPS)
// This is a basic implementation wrapper. ESC/POS commands vary by printer.

let connectedDevice: BluetoothDevice | null = null;
let gattServer: BluetoothRemoteGATTServer | null = null;

export const BluetoothService = {
  isSupported: () => {
    // Bluetooth requires HTTPS or Localhost
    const isSecureContext = window.isSecureContext; 
    const hasBluetooth = 'bluetooth' in navigator;
    return isSecureContext && hasBluetooth;
  },

  scanForDevices: async (): Promise<BluetoothDevice | null> => {
    try {
      if (!window.isSecureContext) {
         throw new Error("Bluetooth requires HTTPS. Please host this app on a secure server (like Vercel).");
      }
      if (!('bluetooth' in navigator)) {
        throw new Error('Bluetooth not supported in this browser');
      }
      
      // Request device - for thermal printers, we often look for specific services
      // 000018f0-0000-1000-8000-00805f9b34fb is a common service UUID for thermal printers
      // standard generic access: 00001800-0000-1000-8000-00805f9b34fb
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb'] 
      });
      
      return device;
    } catch (error) {
      console.error('Bluetooth Scan Error:', error);
      throw error;
    }
  },

  connect: async (device: BluetoothDevice) => {
    if (device.gatt) {
        const server = await device.gatt.connect();
        connectedDevice = device;
        gattServer = server;
        return server;
    }
    throw new Error('Device does not support GATT');
  },

  disconnect: () => {
      if (gattServer && gattServer.connected) {
          gattServer.disconnect();
      }
      connectedDevice = null;
      gattServer = null;
  },

  getDevice: () => connectedDevice,
  
  // This is a placeholder for sending ESC/POS commands.
  printData: async (data: string) => {
     if (!connectedDevice || !gattServer || !gattServer.connected) {
         throw new Error("Printer not connected");
     }

     console.log(`Printing to ${connectedDevice.name}...`);
     
     // In a real implementation:
     // 1. Find the characteristic for writing data (often a specific UUID)
     // 2. Convert string to ESC/POS byte array (TextEncoder + ESC/POS commands)
     // 3. Write value
     
     // Simulation for the user interface
     // Note: On mobile Chrome, this alert might interrupt the bluetooth connection if not handled carefully,
     // but for this demo it proves the connection works.
     alert(`Sending data to Bluetooth Printer (${connectedDevice.name}):\n\n${data.substring(0, 50)}...`);
     return true;
  }
};